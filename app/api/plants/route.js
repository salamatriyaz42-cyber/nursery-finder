import { getDatabase } from "../../../lib/db";
import {
  distanceKm,
  getLocationParams,
  getRadiusParam,
  isValidCoordinates,
} from "../../../lib/geo";

const plantTypes = ["Indoor", "Outdoor", "Flowering", "Succulent"];
const plantColors = ["Green", "Red", "Pink", "Yellow", "White", "Purple"];

function errorResponse(message, status) {
  return Response.json({ error: message }, { status });
}

export async function GET(request) {
  const url = new URL(request.url);

  try {
    const { location, error: locationError } = getLocationParams(url);
    if (locationError) return errorResponse(locationError, 400);

    const { radiusKm, error: radiusError } = getRadiusParam(url, location);
    if (radiusError) return errorResponse(radiusError, 400);

    const conditions = [];
    const values = {};
    const search = url.searchParams.get("search")?.trim();
    const type = url.searchParams.get("type");
    const color = url.searchParams.get("color");
    const maxPriceValue = url.searchParams.get("maxPrice");
    const nurseryIdValue = url.searchParams.get("nurseryId");
    const idValue = url.searchParams.get("id");

    if (type && type !== "All") {
      if (!plantTypes.includes(type)) return errorResponse("Unknown plant type.", 400);
      conditions.push("p.type = @type");
      values.type = type;
    }

    if (color && color !== "All") {
      if (!plantColors.includes(color)) return errorResponse("Unknown plant color.", 400);
      conditions.push("p.color = @color");
      values.color = color;
    }

    if (maxPriceValue !== null && maxPriceValue.trim() !== "") {
      const maxPrice = Number(maxPriceValue);
      if (!Number.isInteger(maxPrice) || maxPrice < 0) {
        return errorResponse("maxPrice must be a non-negative whole number.", 400);
      }
      conditions.push("p.price <= @maxPrice");
      values.maxPrice = maxPrice;
    }

    if (nurseryIdValue !== null && nurseryIdValue.trim() !== "") {
      const nurseryId = Number(nurseryIdValue);
      if (!Number.isInteger(nurseryId) || nurseryId < 1) {
        return errorResponse("nurseryId must be a positive whole number.", 400);
      }
      conditions.push("p.nursery_id = @nurseryId");
      values.nurseryId = nurseryId;
    }

    if (idValue !== null && idValue.trim() !== "") {
      const id = Number(idValue);
      if (!Number.isInteger(id) || id < 1) {
        return errorResponse("id must be a positive whole number.", 400);
      }
      conditions.push("p.id = @id");
      values.id = id;
    }

    if (search) {
      const escapedSearch = search.replace(/[\\%_]/g, "\\$&");
      conditions.push(
        "(p.name LIKE @search ESCAPE '\\' OR p.botanical_name LIKE @search ESCAPE '\\' OR p.type LIKE @search ESCAPE '\\' OR p.color LIKE @search ESCAPE '\\' OR n.name LIKE @search ESCAPE '\\' OR n.area LIKE @search ESCAPE '\\' OR n.address LIKE @search ESCAPE '\\')",
      );
      values.search = `%${escapedSearch}%`;
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const db = getDatabase();
    const records = db
      .prepare(`
        SELECT
          p.*,
          n.name AS nursery_name,
          n.area,
          n.phone AS nursery_phone,
          n.address AS nursery_address,
          n.open_hours AS nursery_open_hours,
          n.lat AS nursery_lat,
          n.lng AS nursery_lng
        FROM plants p
        JOIN nurseries n ON n.id = p.nursery_id
        ${where}
        ORDER BY p.id
      `)
      .all(values);

    let plants = records.map((plant) => ({
      ...plant,
      distance_km: location &&
        isValidCoordinates(Number(plant.nursery_lat), Number(plant.nursery_lng))
        ? distanceKm(location, { lat: plant.nursery_lat, lng: plant.nursery_lng })
        : null,
    }));

    if (location) {
      plants.sort(
        (left, right) => left.distance_km - right.distance_km || left.id - right.id,
      );
    }

    if (radiusKm !== null) {
      plants = plants.filter((plant) => plant.distance_km <= radiusKm);
    }

    return Response.json({ plants, total: plants.length });
  } catch (error) {
    console.error("GET /api/plants failed:", error);
    return errorResponse("Unable to load plants right now.", 500);
  }
}

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return errorResponse("Request body must be valid JSON.", 400);
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return errorResponse("Request body must be a JSON object.", 400);
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const type = input.type;
  const color = input.color;
  const price = Number(input.price);
  const nurseryId = Number(input.nurseryId ?? input.nursery_id);

  if (!name || name.length > 100) {
    return errorResponse("Plant name is required and must be 100 characters or fewer.", 400);
  }
  if (!plantTypes.includes(type)) return errorResponse("Choose a valid plant type.", 400);
  if (!plantColors.includes(color)) return errorResponse("Choose a valid plant color.", 400);
  if (!Number.isInteger(price) || price < 0 || price > 1000000) {
    return errorResponse("Price must be a whole number between Rs. 0 and Rs. 1,000,000.", 400);
  }
  if (!Number.isInteger(nurseryId) || nurseryId < 1) {
    return errorResponse("Choose a valid nursery.", 400);
  }

  const optionalText = (value, label, maximum = 1000) => {
    if (value === undefined || value === null || value === "") return "";
    if (typeof value !== "string" || value.trim().length > maximum) {
      throw new TypeError(`${label} must be text with at most ${maximum} characters.`);
    }
    return value.trim();
  };

  let botanicalName;
  let sunlight;
  let water;
  let careTips;
  let description;
  try {
    botanicalName = optionalText(input.botanical_name ?? input.botanicalName, "Botanical name", 120);
    sunlight = optionalText(input.sunlight, "Sunlight", 300);
    water = optionalText(input.water, "Watering", 300);
    careTips = optionalText(input.care_tips ?? input.careTips, "Care tips", 500);
    description = optionalText(input.description, "Description", 1500);
  } catch (error) {
    return errorResponse(error.message, 400);
  }

  try {
    const db = getDatabase();
    const nursery = db.prepare("SELECT id FROM nurseries WHERE id = ?").get(nurseryId);
    if (!nursery) return errorResponse("The selected nursery was not found.", 404);

    const result = db
      .prepare(`
        INSERT INTO plants (
          nursery_id, name, botanical_name, type, color, price, sunlight, water,
          care_tips, description, in_stock
        ) VALUES (
          @nurseryId, @name, @botanicalName, @type, @color, @price, @sunlight, @water,
          @careTips, @description, 1
        )
      `)
      .run({
        nurseryId,
        name,
        botanicalName,
        type,
        color,
        price,
        sunlight,
        water,
        careTips,
        description,
      });

    const plant = db
      .prepare(`
        SELECT p.*, n.name AS nursery_name, n.area, n.phone AS nursery_phone,
          n.address AS nursery_address, n.open_hours AS nursery_open_hours,
          n.lat AS nursery_lat, n.lng AS nursery_lng
        FROM plants p
        JOIN nurseries n ON n.id = p.nursery_id
        WHERE p.id = ?
      `)
      .get(result.lastInsertRowid);

    return Response.json({ plant }, { status: 201 });
  } catch (error) {
    console.error("POST /api/plants failed:", error);
    return errorResponse("Unable to add this plant right now.", 500);
  }
}

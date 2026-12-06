import { getDatabase } from "../../../lib/db";
import {
  distanceKm,
  getLocationParams,
  getRadiusParam,
  isValidCoordinates,
} from "../../../lib/geo";

const plantTypes = ["Indoor", "Outdoor", "Flowering", "Succulent"];
const plantColors = ["Green", "Red", "Pink", "Yellow", "White", "Purple"];

export async function GET(request) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim();
  const { location, error: locationError } = getLocationParams(url);
  if (locationError) {
    return Response.json({ error: locationError }, { status: 400 });
  }

  const { radiusKm, error: radiusError } = getRadiusParam(url, location);
  if (radiusError) {
    return Response.json({ error: radiusError }, { status: 400 });
  }

  try {
    const conditions = [];
    const values = {};
    const plantConditions = [];
    const type = url.searchParams.get("type");
    const color = url.searchParams.get("color");
    const maxPriceValue = url.searchParams.get("maxPrice");

    if (type && type !== "All") {
      if (!plantTypes.includes(type)) {
        return Response.json({ error: "Unknown plant type." }, { status: 400 });
      }
      plantConditions.push("p.type = @type");
      values.type = type;
    }

    if (color && color !== "All") {
      if (!plantColors.includes(color)) {
        return Response.json({ error: "Unknown plant color." }, { status: 400 });
      }
      plantConditions.push("p.color = @color");
      values.color = color;
    }

    if (maxPriceValue !== null && maxPriceValue.trim() !== "") {
      const maxPrice = Number(maxPriceValue);
      if (!Number.isInteger(maxPrice) || maxPrice < 0) {
        return Response.json(
          { error: "maxPrice must be a non-negative whole number." },
          { status: 400 },
        );
      }
      plantConditions.push("p.price <= @maxPrice");
      values.maxPrice = maxPrice;
    }

    if (search) {
      const escapedSearch = search.replace(/[\\%_]/g, "\\$&");
      values.search = `%${escapedSearch}%`;
      conditions.push(`(
        n.name LIKE @search ESCAPE '\\'
        OR n.area LIKE @search ESCAPE '\\'
        OR n.address LIKE @search ESCAPE '\\'
        OR EXISTS (
          SELECT 1 FROM plants search_plant
          WHERE search_plant.nursery_id = n.id
            AND (
              search_plant.name LIKE @search ESCAPE '\\'
              OR search_plant.botanical_name LIKE @search ESCAPE '\\'
              OR search_plant.type LIKE @search ESCAPE '\\'
              OR search_plant.color LIKE @search ESCAPE '\\'
            )
        )
      )`);
    }

    if (plantConditions.length) {
      conditions.push(
        `EXISTS (SELECT 1 FROM plants p WHERE p.nursery_id = n.id AND ${plantConditions.join(" AND ")})`,
      );
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const db = getDatabase();
    const records = db
      .prepare(`
        SELECT n.*, COUNT(p.id) AS plant_count
        FROM nurseries n
        LEFT JOIN plants p ON p.nursery_id = n.id
        ${where}
        GROUP BY n.id
        ORDER BY n.id
      `)
      .all(values);

    let nurseries = records.map((nursery) => ({
      ...nursery,
      distance_km: location &&
        isValidCoordinates(Number(nursery.lat), Number(nursery.lng))
        ? distanceKm(location, { lat: nursery.lat, lng: nursery.lng })
        : null,
    }));

    if (location) {
      nurseries.sort((left, right) => {
        if (left.distance_km === null && right.distance_km === null) {
          return left.name.localeCompare(right.name);
        }
        if (left.distance_km === null) return 1;
        if (right.distance_km === null) return -1;
        return left.distance_km - right.distance_km;
      });
    } else {
      nurseries.sort((left, right) => left.name.localeCompare(right.name));
    }

    if (radiusKm !== null) {
      nurseries = nurseries.filter((nursery) => nursery.distance_km <= radiusKm);
    }

    return Response.json({ nurseries, total: nurseries.length });
  } catch (error) {
    console.error("GET /api/nurseries failed:", error);
    return Response.json({ error: "Unable to load nurseries right now." }, { status: 500 });
  }
}

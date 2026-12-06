export function isValidCoordinates(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function distanceKm(from, to) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(to.lat - from.lat);
  const longitudeDelta = radians(to.lng - from.lng);
  const fromLatitude = radians(from.lat);
  const toLatitude = radians(to.lat);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;
  const boundedHaversine = Math.min(1, Math.max(0, haversine));

  return (
    6371 *
    2 *
    Math.atan2(Math.sqrt(boundedHaversine), Math.sqrt(1 - boundedHaversine))
  );
}

export function getLocationParams(url) {
  const latValue = url.searchParams.get("lat");
  const lngValue = url.searchParams.get("lng");

  if (latValue === null && lngValue === null) return { location: null };
  if (latValue === null || lngValue === null) {
    return { error: "Both lat and lng are required to calculate distances." };
  }
  if (!latValue.trim() || !lngValue.trim()) {
    return { error: "lat and lng must be valid geographic coordinates." };
  }

  const lat = Number(latValue);
  const lng = Number(lngValue);
  if (!isValidCoordinates(lat, lng)) {
    return { error: "lat and lng must be valid geographic coordinates." };
  }

  return { location: { lat, lng } };
}

export function getRadiusParam(url, location) {
  const radiusValue = url.searchParams.get("radiusKm");
  if (radiusValue === null) return { radiusKm: null };
  if (!location) {
    return { error: "lat and lng are required when filtering by distance." };
  }

  const radiusKm = Number(radiusValue);
  if (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 1000) {
    return { error: "radiusKm must be greater than 0 and no more than 1000." };
  }

  return { radiusKm };
}

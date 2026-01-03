type Coordinate = { latitude: number; longitude: number };

export function calculateRegion(coords: Coordinate[]) {
  if (coords.length === 0) {
    throw new Error("No coordinates provided");
  }

  let minLat = coords[0].latitude;
  let maxLat = coords[0].latitude;
  let minLong = coords[0].longitude;
  let maxLong = coords[0].longitude;

  for (const coord of coords) {
    minLat = Math.min(minLat, coord.latitude);
    maxLat = Math.max(maxLat, coord.latitude);
    minLong = Math.min(minLong, coord.longitude);
    maxLong = Math.max(maxLong, coord.longitude);
  }

  const latitude = (minLat + maxLat) / 2;
  const longitude = (minLong + maxLong) / 2;
  const latitudeDelta = 0.001;
  const longitudeDelta = 0.002;

  return { latitude, longitude, latitudeDelta, longitudeDelta };
}

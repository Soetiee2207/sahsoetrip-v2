import { geoMercator, geoPath } from 'd3-geo';
import * as fs from 'fs';

const geoData = JSON.parse(fs.readFileSync('public/map/historical-63/vietnam-63.geojson', 'utf8'));

// Reverse all rings
geoData.features.forEach(f => {
  if (f.geometry.type === 'Polygon') {
    f.geometry.coordinates.forEach(ring => ring.reverse());
  } else if (f.geometry.type === 'MultiPolygon') {
    f.geometry.coordinates.forEach(poly => poly.forEach(ring => ring.reverse()));
  }
});

const projection = geoMercator().fitSize([800, 1000], geoData);
const pathGenerator = geoPath().projection(projection);

const anGiang = geoData.features[0];
const bounds = pathGenerator.bounds(anGiang);
console.log("An Giang bounds:", bounds);

const allBounds = pathGenerator.bounds(geoData);
console.log("All bounds:", allBounds);

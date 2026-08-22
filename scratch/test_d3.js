import { geoMercator, geoPath } from 'd3-geo';
import * as fs from 'fs';

const geoData = JSON.parse(fs.readFileSync('public/map/historical-63/vietnam-63.geojson', 'utf8'));

const projection = geoMercator().fitSize([800, 1000], geoData);
const pathGenerator = geoPath().projection(projection);

const firstFeature = geoData.features[0];
console.log("FIRST FEATURE:", firstFeature.properties.name);
const d = pathGenerator(firstFeature);
console.log("FIRST PATH D (first 100 chars):", d.substring(0, 100));

const bounds = pathGenerator.bounds(geoData);
console.log("TOTAL BOUNDS:", bounds);

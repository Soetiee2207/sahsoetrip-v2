import * as fs from 'fs';
import * as path from 'path';

async function generate() {
  const geojsonPath = path.join(process.cwd(), 'public/map/historical-63/vietnam-63.geojson');
  const geojson = JSON.parse(fs.readFileSync(geojsonPath, 'utf8'));
  
  if (geojson.features.length !== 63) {
    throw new Error('GeoJSON does not have exactly 63 features');
  }

  // Fetch full_json_generated_data_vn_units.json from thanglequoc v2.4.0
  const url = 'https://raw.githubusercontent.com/thanglequoc/vietnamese-provinces-database/v2.4.0/json/full_json_generated_data_vn_units.json';
  console.log(`Fetching canonical data from ${url}...`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.statusText}`);
  }
  
  const thanglequocData = await response.json();
  const provincesMap = new Map();
  for (const p of thanglequocData) {
    provincesMap.set(p.Code, p);
  }

  const output = [];
  const codes = new Set();
  const geoIds = new Set();

  for (const feature of geojson.features) {
    const props = feature.properties;
    const tq = provincesMap.get(props.code);
    
    if (!tq) {
      throw new Error(`Missing province code ${props.code} in thanglequoc data`);
    }

    if (!tq.AdministrativeRegionName) {
      throw new Error(`Null region for ${props.code}`);
    }

    if (!tq.AdministrativeUnitFullName) {
      throw new Error(`Null admin_type for ${props.code}`);
    }

    const record = {
      code: props.code,
      name: tq.FullName,
      name_en: tq.FullNameEn,
      region: tq.AdministrativeRegionName,
      admin_type: tq.AdministrativeUnitFullName,
      geometry_id: props.id || props.code
    };

    if (codes.has(record.code)) {
      throw new Error(`Duplicate code: ${record.code}`);
    }
    codes.add(record.code);

    if (geoIds.has(record.geometry_id)) {
      throw new Error(`Duplicate geometry_id: ${record.geometry_id}`);
    }
    geoIds.add(record.geometry_id);

    output.push(record);
  }

  if (output.length !== 63) {
    throw new Error(`Final output count is ${output.length}, expected 63`);
  }

  const outPath = path.join(process.cwd(), 'public/map/historical-63/provinces.json');
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`✅ Generated ${outPath} with exactly 63 records.`);
}

generate().catch(e => {
  console.error('Validation Error:', e);
  process.exit(1);
});

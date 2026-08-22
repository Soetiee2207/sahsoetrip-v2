import json
import sys
import os

print("Validating topology of vietnam-63.geojson...")

try:
    with open(os.path.join("public", "map", "historical-63", "vietnam-63.geojson"), encoding="utf-8") as f:
        data = json.load(f)
except Exception as e:
    print("VALIDATION FAILED: Invalid JSON", e)
    sys.exit(1)

features = data.get('features', [])
if len(features) != 63:
    print(f"VALIDATION FAILED: Found {len(features)} features, expected 63.")
    sys.exit(1)

# Check for islands in Da Nang and Khanh Hoa
has_da_nang = False
has_khanh_hoa = False

for f in features:
    props = f.get('properties', {})
    name_en = props.get('name_en', '')
    if name_en == 'Da Nang':
        # Check max long
        lons = [c[0] for p in f['geometry']['coordinates'] for r in (p if f['geometry']['type']=='MultiPolygon' else [p]) for c in r]
        if max(lons) > 111.0:
            has_da_nang = True
    if name_en == 'Khanh Hoa':
        lons = [c[0] for p in f['geometry']['coordinates'] for r in (p if f['geometry']['type']=='MultiPolygon' else [p]) for c in r]
        if max(lons) > 111.0:
            has_khanh_hoa = True

if not has_da_nang or not has_khanh_hoa:
    print("VALIDATION FAILED: Islands (Hoang Sa/Truong Sa) seem to be missing after simplification.")
    sys.exit(1)

print("Topology validation PASSED. File has 63 features and preserves islands.")

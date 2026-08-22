import json
import os
import re
import unicodedata

def remove_accents(input_str):
    if not input_str:
        return ""
    nfkd_form = unicodedata.normalize('NFKD', input_str)
    return u"".join([c for c in nfkd_form if not unicodedata.combining(c)]).replace('Đ', 'D').replace('đ', 'd')

def clean_name(name):
    name = re.sub(r'^(Tỉnh|Thành phố)\s+', '', name)
    return remove_accents(name).strip().lower()

def generate_name_en(name):
    name = re.sub(r'^(Tỉnh|Thành phố)\s+', '', name)
    return remove_accents(name).strip()

print("Loading raw geojson...")
with open(os.path.join("scripts", "geography", "extract", "vietnam-raw.geojson"), encoding="utf-8") as f:
    raw_geojson = json.load(f)

print("Loading canonical metadata...")
with open(os.path.join("public", "map", "historical-63", "provinces.json"), encoding="utf-8") as f:
    metadata = json.load(f)

print(f"Loaded {len(raw_geojson['features'])} geojson features and {len(metadata)} metadata entries.")

canonical_map = {}
for m in metadata:
    full_name = m.get("FullName", m.get("name", ""))
    c_name = clean_name(full_name)
    if c_name == 'hue': c_name = 'thua thien - hue' # map new hue to old thua thien hue
    if c_name == 'ba ria - vung tau': c_name = 'ba ria-vung tau'
    canonical_map[c_name] = {
        "code": m.get("Code", m.get("code")),
        "name": full_name,
        "name_en": m.get("FullNameEn", m.get("name_en", generate_name_en(full_name)))
    }

matched_codes = set()
out_features = []
for f in raw_geojson['features']:
    props = f['properties']
    raw_name_eng = props['NAME_ENG']
    c_name = raw_name_eng.lower().strip()
    
    if c_name == 'thua thien hue': c_name = 'thua thien - hue'
    if c_name == 'can tho': c_name = 'can tho'
    
    if c_name not in canonical_map:
        found = False
        for k in canonical_map:
            if c_name.replace('-', ' ') == k.replace('-', ' '):
                c_name = k
                found = True
                break
        if not found:
            print(f"VALIDATION FAILED: Could not map feature {raw_name_eng} (normalized: {c_name})")
            exit(1)
            
    canon = canonical_map[c_name]
    if canon['code'] in matched_codes:
        print(f"VALIDATION FAILED: Duplicate code mapping for {canon['code']} ({canon['name']})")
        exit(1)
        
    matched_codes.add(canon['code'])
    
    f['properties'] = {
        "id": canon['code'],
        "code": canon['code'],
        "name": canon['name'],
        "name_en": canon['name_en']
    }
    out_features.append(f)

if len(matched_codes) != 63:
    print(f"VALIDATION FAILED: Matched {len(matched_codes)} unique codes, expected 63")
    exit(1)

raw_geojson['features'] = out_features

out_path = os.path.join("scripts", "geography", "transform", "vietnam-normalized.geojson")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(raw_geojson, f, ensure_ascii=False)

print(f"Successfully normalized and validated 1-to-1 mappings. Saved to {out_path}")

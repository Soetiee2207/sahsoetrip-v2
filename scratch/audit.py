import json
import os
from collections import Counter

GEOJSON_PATH = "public/map/historical-63/vietnam-63.geojson"
METADATA_PATH = "public/map/historical-63/provinces.json"

def audit():
    with open("audit_report.txt", "w", encoding="utf-8") as out:
        out.write("--- SahSoeTrip Geography Audit ---\n")
        
        with open(GEOJSON_PATH, encoding="utf-8") as f:
            geojson = json.load(f)
        
        with open(METADATA_PATH, encoding="utf-8") as f:
            metadata = json.load(f)
        
        features = geojson.get("features", [])
        
        feature_count = len(features)
        metadata_count = len(metadata)
        
        geo_codes = [f["properties"].get("code") for f in features]
        meta_codes = [m.get("Code", m.get("code")) for m in metadata]
        
        unique_geo_codes = len(set(geo_codes))
        unique_meta_codes = len(set(meta_codes))
        
        geo_ids = [f["properties"].get("id") for f in features]
        unique_geo_ids = len(set(geo_ids))
        
        orphan_geo = len([c for c in geo_codes if c not in meta_codes])
        orphan_meta = len([c for c in meta_codes if c not in geo_codes])
        
        duplicate_geo = [k for k, v in Counter(geo_codes).items() if v > 1]
        duplicate_meta = [k for k, v in Counter(meta_codes).items() if v > 1]
        
        out.write("\n# Audit 1 - Feature Integrity\n")
        out.write(f"Features: {feature_count}\n")
        out.write(f"Metadata Records: {metadata_count}\n")
        out.write(f"Unique Geo Codes: {unique_geo_codes}\n")
        out.write(f"Unique Meta Codes: {unique_meta_codes}\n")
        out.write(f"Unique Geo IDs: {unique_geo_ids}\n")
        out.write(f"Orphan Geo: {orphan_geo}\n")
        out.write(f"Orphan Meta: {orphan_meta}\n")
        out.write(f"Duplicate Geo: {duplicate_geo}\n")
        out.write(f"Duplicate Meta: {duplicate_meta}\n")
        
        out.write("\n# Audit 2 - Canonical Mapping (Special Attention)\n")
        special = ['huế', 'hà nội', 'đà nẵng', 'khánh hòa', 'kiên giang']
        
        for c in meta_codes:
            meta_rec = next((m for m in metadata if m.get("Code", m.get("code")) == c), None)
            geo_rec = next((g for g in features if g["properties"].get("code") == c), None)
            
            m_name = meta_rec.get("FullName", meta_rec.get("name", ""))
            g_name = geo_rec["properties"].get("name", "") if geo_rec else "N/A"
            
            for s in special:
                if s in m_name.lower():
                    out.write(f"Meta: {m_name} (Code: {c}) -> GeoJSON: {g_name} (Code: {geo_rec['properties'].get('code') if geo_rec else 'N/A'})\n")
        
        out.write("\n# Audit 3 - Geometry Validity\n")
        poly_count = sum(1 for f in features if f["geometry"]["type"] == "Polygon")
        multipoly_count = sum(1 for f in features if f["geometry"]["type"] == "MultiPolygon")
        invalid_count = sum(1 for f in features if not f.get("geometry") or not f["geometry"].get("coordinates"))
        
        out.write(f"Polygon Count: {poly_count}\n")
        out.write(f"MultiPolygon Count: {multipoly_count}\n")
        out.write(f"Invalid Geometries: {invalid_count}\n")
        
        out.write("\n# Audit 4 - Islands\n")
        for f in features:
            name_en = f["properties"].get("name_en", "")
            if name_en in ["Da Nang", "Khanh Hoa"]:
                geom = f["geometry"]
                coords = []
                if geom["type"] == "Polygon":
                    coords = [p for r in geom["coordinates"] for p in r]
                elif geom["type"] == "MultiPolygon":
                    coords = [p for poly in geom["coordinates"] for r in poly for p in r]
                
                max_lon = max([c[0] for c in coords]) if coords else 0
                out.write(f"{name_en}: Max Longitude = {max_lon}\n")
                if name_en == "Da Nang" and max_lon > 111.0:
                    out.write(" -> Hoàng Sa (Paracel Islands) is present.\n")
                if name_en == "Khanh Hoa" and max_lon > 111.0:
                    out.write(" -> Trường Sa (Spratly Islands) is present.\n")
    
        out.write("\n# Audit 5 - File Size\n")
        size_mb = os.path.getsize(GEOJSON_PATH) / (1024 * 1024)
        out.write(f"Final GeoJSON Size: {size_mb:.2f} MB\n")

if __name__ == "__main__":
    audit()

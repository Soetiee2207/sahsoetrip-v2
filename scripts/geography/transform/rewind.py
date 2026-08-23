import json
import sys

def main():
    if len(sys.argv) < 2:
        print("Usage: python rewind.py <input_geojson>")
        sys.exit(1)
        
    filepath = sys.argv[1]
    
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
        
    for feature in data.get('features', []):
        geom = feature.get('geometry')
        if not geom:
            continue
            
        geom_type = geom.get('type')
        coords = geom.get('coordinates', [])
        
        if geom_type == 'Polygon':
            for ring in coords:
                ring.reverse()
        elif geom_type == 'MultiPolygon':
            for poly in coords:
                for ring in poly:
                    ring.reverse()
                    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        
    print(f"Rewound polygons in {filepath}")

if __name__ == "__main__":
    main()

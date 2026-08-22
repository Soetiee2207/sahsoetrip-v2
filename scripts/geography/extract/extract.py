import geopandas as gpd
import sys
import os

print("Loading provinces.shp...")
if not os.path.exists("provinces.shp"):
    print("Error: provinces.shp not found in current directory.")
    sys.exit(1)

gdf = gpd.read_file("provinces.shp")
print(f"Loaded {len(gdf)} features.")

print("Transforming to EPSG:4326...")
gdf = gdf.to_crs("EPSG:4326")

print("Saving to vietnam-raw.geojson...")
gdf.to_file("vietnam-raw.geojson", driver="GeoJSON")
print("Extraction complete.")

#!/usr/bin/env Rscript
library(sf)

# Load the RDA file
load("provinces.rda")

# The loaded object is likely named 'provinces' or 'provinces_r', etc.
# Check what objects are available in the current environment
objs <- ls()
cat("Loaded objects:", objs, "\n")

# Assuming the object is named 'provinces'
if("provinces" %in% objs) {
  obj <- get("provinces")
} else if ("provinces_r" %in% objs) {
  obj <- get("provinces_r")
} else {
  stop("Could not find the expected spatial object in RDA file.")
}

# Convert sp to sf
sf_obj <- st_as_sf(obj)

# Ensure WGS84
sf_obj <- st_transform(sf_obj, 4326)

# Write to GeoJSON
st_write(sf_obj, "vietnam-raw.geojson", driver="GeoJSON", delete_dsn=TRUE)

cat("Successfully exported vietnam-raw.geojson\n")

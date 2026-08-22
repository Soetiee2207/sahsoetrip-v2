# SahSoeTrip Historical 63-Province Geography Provenance

This document records the exact provenance and transformation pipeline for the immutable `vietnam-63.geojson` map used by SahSoeTrip.

## Metadata Source

* **Repository:** `thanglequoc/vietnamese-provinces-database`
* **Release:** `v2.4.0`
* **Commit:** `fac63085ebd479633cfad284455df8f663eefb86`
* **License:** MIT
* **Attribution:** Thang Le Quoc and contributors
* **Scope:** 63 provinces and municipalities

## Geometry Source

* **Repository:** `choisy/censusVN2009`
* **Commit:** `5088b03f9741ddf3e84c0c61469d6b7fa62da32e` (master branch snapshot)
* **License:** MIT
* **Attribution:** Marc Choisy and contributors
* **Scope:** 63 provinces and municipalities (post-2008 administrative update)

## Transformation

The raw dataset was transformed using a custom pipeline located in `scripts/geography/`:

1. **Extraction** (`scripts/geography/extract/extract.py`):
   The raw ESRI shapefiles (`provinces.shp` etc.) from `censusVN2009/data-raw/Polygons` were extracted and converted to a raw WGS84 GeoJSON using `geopandas`.

2. **Normalization & ID Mapping** (`scripts/geography/transform/normalize.py`):
   Each feature in the raw GeoJSON was mapped 1-to-1 to the canonical `thanglequoc` `v2.4.0` metadata (`provinces.json`). Unnecessary fields were stripped. The resulting properties contain only canonical identifiers (`id`, `code`, `name`, `name_en`).
   - *Mapping Note:* Due to a recent administrative change where Thừa Thiên Huế became `Thành phố Huế` in the canonical metadata, the mapping normalizes this transition back to the canonical ID.

3. **Simplification** (`geography:simplify` script in `package.json`):
   The normalized dataset was simplified using `mapshaper` with the Visvalingam algorithm at 5% retention (`-simplify visvalingam 5% keep-shapes`). This reduced the file size from ~30MB (raw) to under 1MB while preserving topology and multi-polygon islands.

4. **Topology Validation** (`scripts/geography/validate/topology_validate.py`):
   Verified that the simplified `vietnam-63.geojson` contains exactly 63 features, consists of valid geometries, and successfully retains the islands of Hoàng Sa (Paracel Islands) bound to Đà Nẵng and Trường Sa (Spratly Islands) bound to Khánh Hòa.

The full reproducible pipeline can be run via:
```bash
npm run geography:pipeline
```

## Historical Limitation

The geometry source represents the post-2008 63-unit structure (specifically around the 2009 census). It is used as the legally redistributable geographic basis for SahSoeTrip and must not be described as an independently verified exact reconstruction of every boundary as of February 2025 unless the validation evidence proves this. This distinction is mandatory. The geometry is classified as **compatible/approximate** for the SahSoeTrip historical requirement.

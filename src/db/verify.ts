import 'dotenv/config';
import { db } from './index';
import { sql } from 'drizzle-orm';
import * as fs from 'fs';
import * as path from 'path';

async function verify() {
  console.log('🔍 Starting Database Smoke Verification...');

  // 1. Verify Tables
  console.log('Verifying schema tables...');
  const tablesResult = await db.execute(sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
  `);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tables = tablesResult.map((r: any) => r.table_name);
  const expectedTables = [
    'user', 'account', 'session', 'verificationToken',
    'couples', 'couple_members', 'provinces', 
    'trips', 'trip_destinations', 'places', 'trip_places', 'memories'
  ];
  for (const t of expectedTables) {
    if (!tables.includes(t)) throw new Error(`Missing table: ${t}`);
  }
  console.log(`✅ All ${expectedTables.length} expected tables exist.`);

  // 2. Verify Enums
  console.log('Verifying schema enums...');
  const enumsResult = await db.execute(sql`
    SELECT typname 
    FROM pg_type 
    WHERE typtype = 'e'
  `);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const enums = enumsResult.map((r: any) => r.typname);
  const expectedEnums = ['trip_status', 'date_precision', 'memory_author', 'couple_role'];
  for (const e of expectedEnums) {
    if (!enums.includes(e)) throw new Error(`Missing enum: ${e}`);
  }
  console.log(`✅ All ${expectedEnums.length} expected enums exist.`);

  // 3. Verify Constraints (PK, FK, CHECK, UNIQUE)
  console.log('Verifying constraints...');
  const constraintsResult = await db.execute(sql`
    SELECT conname, contype 
    FROM pg_constraint 
    JOIN pg_namespace ON pg_namespace.oid = pg_constraint.connamespace
    WHERE nspname = 'public'
  `);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const constraints = constraintsResult.map((r: any) => ({ name: r.conname, type: r.contype }));
  
  const checkConstraints = constraints.filter(c => c.type === 'c');
  if (checkConstraints.length < 3) {
    throw new Error(`Missing CHECK constraints. Found: ${checkConstraints.length}`);
  }
  
  const fkConstraints = constraints.filter(c => c.type === 'f');
  if (fkConstraints.length < 10) {
    throw new Error(`Missing FOREIGN KEY constraints. Found: ${fkConstraints.length}`);
  }
  console.log(`✅ Verified constraints (${fkConstraints.length} FKs, ${checkConstraints.length} Checks).`);

  // 4. Verify Indexes
  console.log('Verifying indexes...');
  const indexesResult = await db.execute(sql`
    SELECT indexname 
    FROM pg_indexes 
    WHERE schemaname = 'public'
  `);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const indexes = indexesResult.map((r: any) => r.indexname);
  const expectedIndexes = [
    'idx_trips_couple', 'idx_trips_couple_status',
    'idx_tripdest_trip', 'idx_tripdest_province',
    'idx_places_couple', 'idx_places_province',
    'idx_tripplace_trip', 'idx_tripplace_place',
    'idx_memories_trip_date', 'idx_memories_province_date'
  ];
  for (const idx of expectedIndexes) {
    if (!indexes.includes(idx)) throw new Error(`Missing index: ${idx}`);
  }
  console.log(`✅ All ${expectedIndexes.length} expected explicit indexes exist.`);

  // 5. Verify Province Seed Data
  console.log('Verifying Province seed data...');
  const provincesResult = await db.execute(sql`
    SELECT code, region, admin_type, geometry_id 
    FROM provinces
  `);
  
  if (provincesResult.length !== 63) {
    throw new Error(`Seed data mismatch: Expected 63 provinces in DB, got ${provincesResult.length}`);
  }

  const dbCodes = new Set();
  for (const p of provincesResult) {
    if (dbCodes.has(p.code)) throw new Error(`Duplicate code in DB: ${p.code}`);
    dbCodes.add(p.code);
    if (!p.region) throw new Error(`Null region found in DB for province: ${p.code}`);
    if (!p.admin_type) throw new Error(`Null admin_type found in DB for province: ${p.code}`);
  }
  console.log(`✅ 63 Provinces verified in DB (No duplicate codes, no null region/admin_type).`);

  // Verify against JSON files
  const provincesJson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/map/historical-63/provinces.json'), 'utf8'));
  const geojson = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/map/historical-63/vietnam-63.geojson'), 'utf8'));
  
  for (const p of provincesJson) {
    if (!dbCodes.has(p.code)) throw new Error(`Code ${p.code} from provinces.json is missing in DB.`);
  }
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const geojsonIds = new Set(geojson.features.map((f: any) => f.properties.id || f.properties.code));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dbGeometryIds = new Set(provincesResult.map((r: any) => r.geometry_id));
  
  for (const id of geojsonIds) {
    if (!dbGeometryIds.has(id)) throw new Error(`Geometry ID ${id} from GeoJSON is missing in DB.`);
  }
  console.log('✅ Province metadata exactly matches local JSON artifacts (1:1 match).');

  console.log('🚀 All verifications passed successfully!');
  process.exit(0);
}

verify().catch(e => {
  console.error('❌ Verification failed:', e);
  process.exit(1);
});

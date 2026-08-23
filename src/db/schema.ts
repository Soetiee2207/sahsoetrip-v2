import {
  pgTable,
  text,
  timestamp,
  primaryKey,
  integer,
  uuid,
  varchar,
  date,
  check,
  unique,
  pgEnum,
  numeric,
  index,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import type { AdapterAccount } from 'next-auth/adapters';

// -----------------------------------------------------------------------------
// ENUMS
// -----------------------------------------------------------------------------
export const tripStatusEnum = pgEnum('trip_status', ['DRAFT', 'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']);
export const datePrecisionEnum = pgEnum('date_precision', ['YEAR', 'MONTH', 'DAY']);
export const memoryAuthorEnum = pgEnum('memory_author', ['SAH', 'SOE', 'BOTH']);
export const coupleRoleEnum = pgEnum('couple_role', ['OWNER', 'MEMBER']);

// -----------------------------------------------------------------------------
// AUTH.JS TABLES (Identity)
// -----------------------------------------------------------------------------
export const users = pgTable('user', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name'),
  email: text('email').unique(),
  emailVerified: timestamp('emailVerified', { mode: 'date' }),
  image: text('image'),
});

export const accounts = pgTable(
  'account',
  {
    userId: uuid('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').$type<AdapterAccount['type']>().notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('providerAccountId').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
);

export const sessions = pgTable('session', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: uuid('userId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

export const verificationTokens = pgTable(
  'verificationToken',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
  },
  (vt) => ({
    compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
  })
);

// -----------------------------------------------------------------------------
// OWNERSHIP (Couples)
// -----------------------------------------------------------------------------
export const couples = pgTable('couples', {
  id: uuid('id').defaultRandom().primaryKey(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const coupleMembers = pgTable(
  'couple_members',
  {
    coupleId: uuid('couple_id')
      .notNull()
      .references(() => couples.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: coupleRoleEnum('role').notNull(),
  },
  (t) => ({
    unqCoupleUser: unique('unq_couple_user').on(t.coupleId, t.userId),
  })
);

// -----------------------------------------------------------------------------
// STATIC GEOGRAPHY (Provinces)
// -----------------------------------------------------------------------------
export const provinces = pgTable('provinces', {
  code: varchar('code', { length: 50 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  nameEn: varchar('name_en', { length: 255 }).notNull(),
  region: varchar('region', { length: 100 }), 
  adminType: varchar('admin_type', { length: 100 }),
  geometryId: varchar('geometry_id', { length: 100 }),
});

// -----------------------------------------------------------------------------
// JOURNEY (Trips)
// -----------------------------------------------------------------------------
export const trips = pgTable(
  'trips',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    coupleId: uuid('couple_id')
      .notNull()
      .references(() => couples.id, { onDelete: 'restrict' }),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),
    status: tripStatusEnum('status').notNull(),
    datePrecision: datePrecisionEnum('date_precision').notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    checkDates: check('check_dates', sql`${t.endDate} IS NULL OR ${t.endDate} >= ${t.startDate}`),
    idxCouple: index('idx_trips_couple').on(t.coupleId),
    idxCoupleStatus: index('idx_trips_couple_status').on(t.coupleId, t.status),
  })
);

export const tripDestinations = pgTable(
  'trip_destinations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    provinceCode: varchar('province_code', { length: 50 })
      .notNull()
      .references(() => provinces.code, { onDelete: 'restrict' }),
    order: integer('order').notNull(),
    arrivalDate: date('arrival_date'),
    departureDate: date('departure_date'),
  },
  (t) => ({
    unqTripOrder: unique('unq_trip_order').on(t.tripId, t.order),
    checkOrder: check('check_order', sql`${t.order} > 0`),
    checkDestDates: check(
      'check_dest_dates',
      sql`${t.departureDate} IS NULL OR ${t.arrivalDate} IS NULL OR ${t.departureDate} >= ${t.arrivalDate}`
    ),
    idxTripId: index('idx_tripdest_trip').on(t.tripId),
    idxProvince: index('idx_tripdest_province').on(t.provinceCode),
  })
);

// -----------------------------------------------------------------------------
// PLACES
// -----------------------------------------------------------------------------
export const places = pgTable(
  'places',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    coupleId: uuid('couple_id')
      .notNull()
      .references(() => couples.id, { onDelete: 'restrict' }),
    provinceCode: varchar('province_code', { length: 50 })
      .notNull()
      .references(() => provinces.code, { onDelete: 'restrict' }),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    address: text('address'),
    latitude: numeric('latitude', { precision: 10, scale: 7 }),
    longitude: numeric('longitude', { precision: 10, scale: 7 }),
  },
  (t) => ({
    idxCouple: index('idx_places_couple').on(t.coupleId),
    idxProvince: index('idx_places_province').on(t.provinceCode),
  })
);

export const tripPlaces = pgTable(
  'trip_places',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'cascade' }),
    placeId: uuid('place_id')
      .notNull()
      .references(() => places.id, { onDelete: 'cascade' }),
    order: integer('order'),
    visitDate: date('visit_date'),
  },
  (t) => ({
    unqTripPlace: unique('unq_trip_place').on(t.tripId, t.placeId),
    idxTripId: index('idx_tripplace_trip').on(t.tripId),
    idxPlaceId: index('idx_tripplace_place').on(t.placeId),
  })
);

// -----------------------------------------------------------------------------
// JOURNAL (Memories)
// -----------------------------------------------------------------------------
export const memories = pgTable(
  'memories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    coupleId: uuid('couple_id')
      .notNull()
      .references(() => couples.id, { onDelete: 'restrict' }),
    tripId: uuid('trip_id')
      .notNull()
      .references(() => trips.id, { onDelete: 'restrict' }), // Protect memories from trip deletion
    provinceCode: varchar('province_code', { length: 50 })
      .notNull()
      .references(() => provinces.code, { onDelete: 'restrict' }),
    placeId: uuid('place_id').references(() => places.id, { onDelete: 'set null' }),
    author: memoryAuthorEnum('author').notNull(),
    date: timestamp('date', { withTimezone: true }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    content: text('content').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    idxTripDate: index('idx_memories_trip_date').on(t.tripId, t.date.desc()),
    idxProvinceDate: index('idx_memories_province_date').on(t.provinceCode, t.date.desc()),
  })
);

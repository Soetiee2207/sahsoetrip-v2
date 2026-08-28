import { z } from 'zod';

const coordinateNumber = (min: number, max: number, label: string) =>
  z.union([z.number(), z.string()])
    .nullable()
    .optional()
    .transform((val) => {
      if (val === null || val === undefined || val === '') return null;
      const num = typeof val === 'string' ? parseFloat(val) : val;
      return isNaN(num) ? null : num;
    })
    .refine(
      (val) => val === null || (val >= min && val <= max),
      `${label} must be between ${min} and ${max}`
    );

export const createPlaceSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(255, 'Name cannot exceed 255 characters'),
    provinceCode: z.string().trim().min(1, 'Province code is required'),
    description: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    latitude: coordinateNumber(-90, 90, 'Latitude'),
    longitude: coordinateNumber(-180, 180, 'Longitude'),
  })
  .refine(
    (data) => {
      const hasLat = data.latitude !== null && data.latitude !== undefined;
      const hasLng = data.longitude !== null && data.longitude !== undefined;
      return (hasLat && hasLng) || (!hasLat && !hasLng);
    },
    {
      message: 'Both latitude and longitude must be provided together, or both omitted.',
      path: ['latitude'],
    }
  );

export const updatePlaceSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(255, 'Name cannot exceed 255 characters').optional(),
    description: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    latitude: coordinateNumber(-90, 90, 'Latitude'),
    longitude: coordinateNumber(-180, 180, 'Longitude'),
  })
  .refine(
    (data) => {
      const hasLat = data.latitude !== null && data.latitude !== undefined;
      const hasLng = data.longitude !== null && data.longitude !== undefined;
      return (hasLat && hasLng) || (!hasLat && !hasLng);
    },
    {
      message: 'Both latitude and longitude must be provided together, or both omitted.',
      path: ['latitude'],
    }
  );

export const attachPlaceToTripSchema = z.object({
  placeId: z.string().uuid('Valid Place ID is required'),
  order: z.number().int().positive().nullable().optional(),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid visit date format (YYYY-MM-DD)').nullable().optional(),
});

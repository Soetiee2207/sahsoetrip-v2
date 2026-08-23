import { z } from 'zod';

export const createTripSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().nullable().optional(),
  status: z.enum(['DRAFT', 'PLANNED']),
  datePrecision: z.enum(['YEAR', 'MONTH', 'DAY']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start date format (YYYY-MM-DD)'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid end date format (YYYY-MM-DD)').nullable().optional(),
  destinations: z.array(z.object({
    provinceCode: z.string().min(1),
    order: z.number().int().positive(),
    arrivalDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
    departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  })).min(1, 'At least one destination is required'),
}).refine(data => {
  if (data.endDate && data.startDate) {
    return new Date(data.endDate) >= new Date(data.startDate);
  }
  return true;
}, {
  message: 'End date must be on or after start date',
  path: ['endDate'],
}).refine(data => {
  const orders = new Set(data.destinations.map(d => d.order));
  return orders.size === data.destinations.length;
}, {
  message: 'Destination orders must be unique',
  path: ['destinations'],
});

export const updateTripSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').optional(),
  description: z.string().nullable().optional(),
  status: z.enum(['DRAFT', 'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional(),
  datePrecision: z.enum(['YEAR', 'MONTH', 'DAY']).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
}).refine(data => {
  if (data.endDate && data.startDate) {
    return new Date(data.endDate) >= new Date(data.startDate);
  }
  return true;
}, {
  message: 'End date must be on or after start date',
  path: ['endDate'],
});

export const reorderDestinationsSchema = z.object({
  orderedDestinationIds: z.array(z.string().uuid()).min(1, 'Must provide at least one destination ID to reorder'),
}).refine(data => {
  const ids = new Set(data.orderedDestinationIds);
  return ids.size === data.orderedDestinationIds.length;
}, {
  message: 'Destination IDs must be unique',
  path: ['orderedDestinationIds'],
});

export const addDestinationSchema = z.object({
  provinceCode: z.string().min(1),
  order: z.number().int().positive(),
  arrivalDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

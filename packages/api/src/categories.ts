import {z} from 'zod';
import {actionErrors, successResponse, type ApiContract} from './common';

export const badgeSchema = z.object({categoryId: z.string(), categoryName: z.string(), level: z.number().int().min(1).max(5), name: z.string()}).meta({id: 'Badge'});
export const categoryLevelSchema = z.object({level: z.number(), points: z.number(), name: z.string()});
export const categorySchema = z.object({id: z.string(), name: z.string(), kind: z.enum(['area', 'activity']), levels: z.array(categoryLevelSchema)}).meta({id: 'Category'});
export const categoryListSchema = z.object({categories: z.array(categorySchema), rules: z.array(z.object({id: z.string(), description: z.string()}))});
export type Badge = z.output<typeof badgeSchema>;
export type Category = z.output<typeof categorySchema>;
export type CategoryList = z.output<typeof categoryListSchema>;
export const categoriesContract = {
    '/categories': {get: {operationId: 'listCategories', 'x-display-order': 10, summary: 'Consultar categorías y niveles', tags: ['Categorías'],
        responses: {...actionErrors, '200': successResponse(categoryListSchema, 'Categorías, categorías de actividad y reglas de puntos.')}}},
} satisfies ApiContract;

export const experienceGainSchema = z.object({
    category: categorySchema,
    previousPoints: z.number().nonnegative(),
    points: z.number().nonnegative(),
    gained: z.number().positive(),
});
export const experienceFields = {experience: z.array(experienceGainSchema).optional()};
export type ExperienceGain = z.output<typeof experienceGainSchema>;

import {z} from 'zod';
import {badgeSchema} from './categories';
import {publicUserSchema} from './auth';
import {actionErrors, emptyValueSuccess, idParams, jsonBody, sessionSecurity, optionalSessionSecurity, successResponse, type ApiContract} from './common';

export const userProfileSchema = z.object({
    user: publicUserSchema,
    memberSince: z.string().datetime().nullable().describe('Fecha de registro o, para cuentas anteriores, primera actividad pública disponible.'),
    badges: z.array(badgeSchema),
    stats: z.object({
        edits: z.number().int().nonnegative(),
        comments: z.number().int().nonnegative(),
        topics: z.number().int().nonnegative(),
        votes: z.number().int().nonnegative(),
        specialties: z.array(z.object({id: z.string(), name: z.string()})).max(3),
    }),
});
export const badgeSelectionSchema = z.object({categoryId: z.string().nullable()});
export type UserProfile = z.output<typeof userProfileSchema>;
export const usersContract = {
    '/users/me/badge': {patch: {operationId: 'selectUserBadge', 'x-display-order': 20, summary: 'Elegir tu insignia', tags: ['Usuarios'], security: sessionSecurity,
        requestBody: jsonBody(badgeSelectionSchema), responses: {...actionErrors, '200': emptyValueSuccess}}},
    '/users/:id': {get: {operationId: 'getUserProfile', 'x-display-order': 10, summary: 'Consultar un perfil por nombre de usuario o ID', description: 'El nombre de usuario admite el prefijo @ opcional.', tags: ['Usuarios'], security: optionalSessionSecurity, requestParams: {path: idParams},
        responses: {...actionErrors, '200': successResponse(userProfileSchema, 'Insignias, actividad pública y principales especialidades.')}}},
} satisfies ApiContract;

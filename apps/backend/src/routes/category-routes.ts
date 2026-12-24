import express from 'express';
import type {AppContext} from '#/setup.js';
import {createApiRouter} from '../openapi/router.js';
import {listCategories} from '#/services/categories.js';

export function categoryRoutes(ctx: AppContext): express.Router {
    const api = createApiRouter();
    api.get('/categories', async (_req, res) => {
        const value = await listCategories(ctx.kysely);
        return res.json({success: true, value});
    });
    return api.router;
}

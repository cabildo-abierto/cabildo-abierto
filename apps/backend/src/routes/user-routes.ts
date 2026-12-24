import express from 'express';
import type {AppContext} from '#/setup.js';
import {createApiRouter} from '../openapi/router.js';
import {userProfile, userAchievements} from '#/services/user-profiles.js';
import {requireSession, requiredUser} from '#/auth/middleware.js';
import {TopicActionError} from '#/services/topic-title-edits.js';

export function userRoutes(ctx: AppContext): express.Router {
    const api = createApiRouter();
    api.get('/users/:id', async (req, res) => {
        try { return res.json({success: true, value: await userProfile(ctx.kysely, req.params.id)}); }
        catch (error) {
            if (error instanceof TopicActionError) return res.status(error.status).json({success: false, error: error.message});
            throw error;
        }
    });
    api.patch('/users/me/badge', requireSession(ctx), async (req, res) => {
        const user = requiredUser(req);
        const {badges} = await userAchievements(ctx.kysely, user.id);
        if (req.body.categoryId !== null && !badges.some(badge => badge.categoryId === req.body.categoryId)) {
            return res.status(400).json({success: false, error: 'Todavía no desbloqueaste una insignia en esa categoría.'});
        }
        await ctx.kysely.updateTable('user').set({badge_category_id: req.body.categoryId}).where('id', '=', user.id).execute();
        return res.json({success: true, value: {}});
    });
    return api.router;
}

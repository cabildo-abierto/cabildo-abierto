import {sql, type Kysely, type Transaction} from 'kysely';
import {categoryLevelPoints} from './gamification/levels.js';
import type {Badge, PublicUser, UserProfile} from '@cabildo-abierto/api';
import type {DB} from '#/db/types.js';
import {TopicActionError} from './topic-title-edits.js';

type Database = Kysely<DB> | Transaction<DB>;
export async function selectedUserBadges(database: Database, userIds: string[]): Promise<Map<string, Badge>> {
    if (!userIds.length) return new Map();
    const rows = await database.selectFrom('user').innerJoin('user_category_points as p', join => join
        .onRef('p.user_id', '=', 'user.id').onRef('p.category_id', '=', 'user.badge_category_id'))
        .innerJoin('category', 'category.id', 'p.category_id')
        .innerJoin('category_level as l', join => join.onRef('l.category_id', '=', 'category.id').on(eb => sql<boolean>`${categoryLevelPoints(eb.ref('l.points'), eb.ref('l.level'))} <= ${eb.ref('p.points')}`))
        .select(['user.id', 'category.id as categoryId', 'category.name as categoryName', 'l.level', 'l.name'])
        .where('user.id', 'in', [...new Set(userIds)]).orderBy('l.level', 'desc').execute();
    const result = new Map<string, Badge>();
    for (const row of rows) if (!result.has(row.id)) result.set(row.id, {categoryId: row.categoryId, categoryName: row.categoryName, level: row.level, name: row.name});
    return result;
}
export async function publicUsersWithBadges(database: Database, users: Pick<PublicUser, 'id' | 'username'>[]): Promise<PublicUser[]> {
    const badges = await selectedUserBadges(database, users.map(user => user.id));
    return users.map(user => ({id: user.id, username: user.username, badge: badges.get(user.id) ?? null}));
}
export async function userAchievements(database: Database, id: string) {
    const rows = await database.selectFrom('user_category_points as p')
        .innerJoin('category as c', 'c.id', 'p.category_id')
        .leftJoin('category_level as l', join => join.onRef('l.category_id', '=', 'c.id')
            .on(eb => sql<boolean>`${categoryLevelPoints(eb.ref('l.points'), eb.ref('l.level'))} <= ${eb.ref('p.points')}`))
        .where('p.user_id', '=', id).where('p.points', '>', '0')
        .select(['c.id', 'c.name', 'c.kind', 'l.level', 'l.name as badgeName'])
        .orderBy('p.points', 'desc').orderBy('c.position').orderBy('l.level', 'desc').execute();
    const badges: Badge[] = [];
    const specialties: UserProfile['stats']['specialties'] = [];
    const seen = new Set<string>();
    for (const row of rows) {
        if (seen.has(row.id)) continue;
        seen.add(row.id);
        if (row.kind === 'area' && specialties.length < 3) specialties.push({id: row.id, name: row.name});
        if (row.level && row.badgeName) badges.push({categoryId: row.id, categoryName: row.name, level: row.level, name: row.badgeName});
    }
    return {badges, specialties};
}

async function publicActivity(database: Database, id: string) {
    // Votes target either an edit or a comment. The first title is created with the topic.
    const result = await sql<Omit<UserProfile['stats'], 'specialties'> & {first_activity: Date | null}>`
        SELECT min(r.created_at) AS first_activity,
               count(*) FILTER (WHERE r.type_id = 'edit' AND (e.title IS NULL OR e.id <> (
                    SELECT initial.id FROM edit initial JOIN record ir ON ir.id = initial.id
                    WHERE initial.topic_id = e.topic_id AND initial.title IS NOT NULL
                    ORDER BY ir.created_at, ir.id LIMIT 1
                )))::int AS edits,
               count(*) FILTER (WHERE r.type_id = 'comment')::int AS comments,
               count(*) FILTER (WHERE r.type_id = 'reaction')::int AS votes,
               (SELECT count(*)::int FROM topic WHERE creator_id = ${id} AND visibility = 'public') AS topics
        FROM record r
        LEFT JOIN reaction v ON v.id = r.id
        LEFT JOIN edit e ON e.id = coalesce(v.subject_id, r.id)
        LEFT JOIN comment c ON c.id = coalesce(v.subject_id, r.id)
        JOIN topic t ON t.id = coalesce(e.topic_id, c.topic_id)
        WHERE r.author_id = ${id} AND NOT r.deleted AND t.visibility = 'public'
    `.execute(database);
    return result.rows[0];
}

export async function userProfile(database: Database, reference: string): Promise<UserProfile> {
    const username = reference.replace(/^@/, '').toLowerCase();
    const user = await database.selectFrom('user').select(['id', 'username', 'badge_category_id', 'created_at'])
        .where(eb => eb.or([eb('id', '=', reference), eb('username', '=', username)]))
        .executeTakeFirst();
    if (!user) throw new TopicActionError(404, 'No encontramos ese usuario.');
    const {id} = user;
    const [{badges, specialties}, {first_activity, ...activity}] = await Promise.all([userAchievements(database, id), publicActivity(database, id)]);
    const badge = badges.find(item => item.categoryId === user.badge_category_id) ?? null;
    const memberSince = (user.created_at ?? first_activity)?.toISOString() ?? null;
    return {user: {id, username: user.username, badge}, memberSince, badges, stats: {...activity, specialties}};
}

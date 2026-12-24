import {sql, type Expression} from 'kysely';
import {env} from '#/lib/env.js';

export function categoryLevelPoints(points: Expression<number>, level: Expression<number>) {
    return env.NODE_ENV === 'development' ? sql<number>`${level} * 4` : sql<number>`${points}`;
}

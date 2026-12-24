import {visibleTopic} from '../topic-access.js';
import {sql, type Kysely} from 'kysely';
import type {TopicListOutput, TopicListQuery} from '@cabildo-abierto/api';
import type {DB} from '#/db/types.js';
import {withTopicConnectionCounts} from './connections.js';

export const topicListSummary = sql`json_build_object(
    'id', t.id, 'title', t.title, 'slug', t.slug, 'visibility', t.visibility,
    'categoryIds', ARRAY(SELECT category_id FROM topic_category WHERE topic_id = t.id ORDER BY category_id)
)`;

export async function listTopics(database: Kysely<DB>, options: TopicListQuery): Promise<TopicListOutput> {
    const result = await sql<{totalTopics: number; results: Omit<TopicListOutput['results'][number], 'connections'>[]}>`
        WITH topic_activity AS (
            SELECT edit.topic_id, record.author_id, record.created_at
            FROM edit JOIN record ON record.id = edit.id
            UNION ALL
            SELECT comment.topic_id, record.author_id, record.created_at
            FROM comment JOIN record ON record.id = comment.id
            UNION ALL
            SELECT coalesce(reason.topic_id, subject_edit.topic_id), record.author_id, record.created_at
            FROM reaction JOIN record ON record.id = reaction.id
            LEFT JOIN comment AS reason ON reason.id = reaction.reason_id
            LEFT JOIN edit AS subject_edit ON subject_edit.id = reaction.subject_id
            WHERE reason.topic_id IS NOT NULL OR subject_edit.topic_id IS NOT NULL
        ), ranked AS (
            SELECT topic.id, topic.title, topic.slug, topic.visibility, row_number() OVER (ORDER BY
                count(DISTINCT topic_activity.author_id) FILTER (WHERE topic_activity.created_at >= now() - interval '7 days') DESC,
                count(topic_activity.author_id) DESC,
                min(topic_activity.created_at) DESC NULLS FIRST, topic.title ASC, topic.id ASC
            ) AS position
            FROM topic LEFT JOIN topic_activity ON topic_activity.topic_id = topic.id
            WHERE ${visibleTopic(sql.ref('topic.id'), options.visibility)}
            GROUP BY topic.id
        ), page AS (SELECT * FROM ranked ORDER BY position LIMIT ${options.limit} OFFSET ${options.offset})
        SELECT (SELECT count(*)::int FROM ranked) AS "totalTopics",
            coalesce((SELECT json_agg(json_build_object(
                'topic', ${topicListSummary},
                'matchCount', 0, 'matches', '[]'::json
            ) ORDER BY position) FROM page t), '[]'::json) AS results
    `.execute(database);
    const row = result.rows[0];
    return {...row, results: await withTopicConnectionCounts(database, row.results), totalMatches: 0, offset: options.offset, limit: options.limit};
}

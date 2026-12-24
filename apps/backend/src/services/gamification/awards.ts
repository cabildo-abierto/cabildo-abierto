import {sql, type Transaction} from 'kysely';
import type {DB} from '#/db/types.js';
import type {ExperienceGain} from '@cabildo-abierto/api';
import {listCategories, topicCategoryIds} from '../categories.js';

type AwardInput = {
    sourceRecordId: string; topicId: string; actorId: string; kind: 'edit' | 'comment' | 'validation';
    data: unknown; subjectId?: string; beneficiaryId?: string; replica?: boolean;
    dataPoints?: 0 | 1 | 3; documents?: string[]; footnotes?: string[];
};

async function reserveIdentity(trx: Transaction<DB>, kind: DB['gamification_identity']['kind'], key: string) {
    return Boolean(await trx.insertInto('gamification_identity').values({kind, identity_key: key})
        .onConflict(c => c.columns(['kind', 'identity_key']).doNothing()).returning('identity_key').executeTakeFirst());
}

export async function awardActivity(trx: Transaction<DB>, input: AwardInput): Promise<ExperienceGain[]> {
    const topic = await trx.selectFrom('topic').select(['id', 'title', 'slug', 'visibility', 'creator_id']).where('id', '=', input.topicId).executeTakeFirstOrThrow();
    if (topic.visibility !== 'public') return [];
    const source = await trx.selectFrom('record').select(['created_at', 'author_id']).where('id', '=', input.sourceRecordId).executeTakeFirstOrThrow();
    const settings = await trx.selectFrom('gamification_settings').select('activated_at').executeTakeFirstOrThrow();
    if (source.created_at < settings.activated_at) return [];
    if (source.author_id !== input.actorId) throw new Error('Gamification actor does not match activity author');
    const categoryIds = await topicCategoryIds(trx, topic.id);
    const people = await trx.selectFrom('user').select(['id', 'username'])
        .where('id', 'in', [...new Set([input.actorId, input.beneficiaryId ?? input.actorId, topic.creator_id])]).execute();
    let subject: unknown = null;
    if (input.kind === 'validation') {
        const edit = await trx.selectFrom('edit').selectAll().where('id', '=', input.subjectId!).executeTakeFirstOrThrow();
        const versions = await sql<Record<string, unknown>>`SELECT to_jsonb(v) || jsonb_build_object(
            'document', (SELECT to_jsonb(d) FROM document d WHERE d.id=v.id),
            'dataset', (SELECT to_jsonb(d) FROM dataset d WHERE d.id=v.id),
            'image', (SELECT to_jsonb(i) FROM image i WHERE i.id=v.id),
            'visualization', (SELECT to_jsonb(x) FROM visualization x WHERE x.id=v.id)
        ) AS snapshot FROM block_version v WHERE v.edit_id=${edit.id}`.execute(trx);
        subject = {edit, versions: versions.rows.map(row => row.snapshot)};
    }
    const eventId = input.kind === 'validation' ? `validation:${input.actorId}:${input.subjectId}` : `${input.kind}:${input.sourceRecordId}`;
    const event = await trx.insertInto('gamification_event').values({id: eventId, kind: input.kind, actor_id: input.actorId,
        topic_id: topic.id, occurred_at: source.created_at, snapshot: JSON.stringify({sourceRecordId: input.sourceRecordId,
            actor: people.find(user => user.id === input.actorId), beneficiary: people.find(user => user.id === (input.beneficiaryId ?? input.actorId)),
            creator: people.find(user => user.id === topic.creator_id), topic: {...topic, categoryIds}, activity: input.data, subject})})
        .onConflict(c => c.column('id').doNothing()).returning('id').executeTakeFirst();
    if (!event) return [];
    const awards: {event_id: string; user_id: string; category_id: string; rule: string; points: number}[] = [];
    const add = (userId: string, categoryId: string, rule: string, points: number) => awards.push({event_id: eventId, user_id: userId, category_id: categoryId, rule, points});
    const beneficiary = input.beneficiaryId ?? input.actorId;
    for (const categoryId of categoryIds) add(beneficiary, categoryId, input.kind, input.kind === 'edit' ? 3 : 1);
    if (input.kind === 'edit') add(input.actorId, 'ediciones', 'edit', 1);
    if (input.kind === 'edit' && input.dataPoints) add(input.actorId, 'datos', 'data-edit', input.dataPoints);
    if (input.kind === 'comment') {
        add(input.actorId, 'comentarios', 'comment', 1);
        if (input.replica) add(input.actorId, 'replicas', 'replica', 3);
    }
    for (const block of [...new Set(input.documents ?? [])].sort()) {
        if (await reserveIdentity(trx, 'document', `${topic.id}:${block}`)) add(input.actorId, 'referencias', `document:${block}`, 3);
    }
    for (const note of [...new Set(input.footnotes ?? [])].sort()) {
        if (await reserveIdentity(trx, 'footnote', note)) add(input.actorId, 'referencias', `footnote:${note}`, 1);
    }
    if (input.actorId !== topic.creator_id && await reserveIdentity(trx, 'participant', `${topic.id}:${input.actorId}`)) {
        add(topic.creator_id, 'creacion-temas', 'participant', 1);
    }
    if (!awards.length) return [];
    await trx.insertInto('gamification_award').values(awards).execute();
    const totals = new Map<string, {userId: string; categoryId: string; points: number}>();
    for (const award of awards) {
        const key = JSON.stringify([award.user_id, award.category_id]);
        const entry = totals.get(key) ?? {userId: award.user_id, categoryId: award.category_id, points: 0};
        entry.points += award.points;
        totals.set(key, entry);
    }
    const experience: ExperienceGain[] = [];
    const {categories} = await listCategories(trx);
    // All actions acquire totals in the same order, including rewards for the creator.
    for (const entry of [...totals.values()].sort((a, b) => a.userId.localeCompare(b.userId) || a.categoryId.localeCompare(b.categoryId))) {
        const total = await trx.insertInto('user_category_points').values({user_id: entry.userId, category_id: entry.categoryId, points: entry.points})
            .onConflict(c => c.columns(['user_id', 'category_id']).doUpdateSet({points: sql<string>`user_category_points.points + ${entry.points}`})).returning('points').executeTakeFirstOrThrow();
        if (entry.userId === input.actorId) {
            const category = categories.find(category => category.id === entry.categoryId)!;
            experience.push({category, previousPoints: Number(total.points) - entry.points, points: Number(total.points), gained: entry.points});
        }
    }
    return experience;
}

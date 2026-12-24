import type {Kysely, Transaction} from 'kysely';
import type {CategoryList} from '@cabildo-abierto/api';
import type {DB} from '#/db/types.js';
import {categoryLevelPoints} from './gamification/levels.js';
import {TopicActionError} from './topic-title-edits.js';

type Database = Kysely<DB> | Transaction<DB>;
export async function listCategories(database: Database): Promise<CategoryList> {
    const [categories, levels] = await Promise.all([
        database.selectFrom('category').selectAll().orderBy('position').execute(),
        database.selectFrom('category_level').select(eb => ['category_id', 'level', 'name',
            categoryLevelPoints(eb.ref('points'), eb.ref('level')).as('points')]).orderBy('level').execute(),
    ]);
    return {categories: categories.map(category => ({id: category.id, name: category.name, kind: category.kind,
        levels: levels.filter(level => level.category_id === category.id).map(level => ({level: level.level, points: level.points, name: level.name}))})),
        rules: [
            {id: 'areas', description: 'Solo la actividad pública nueva suma puntos. Cada edición suma 3, cada comentario 1 y cada validación positiva recibida 1, en cada categoría temática vigente del tema.'},
            {id: 'ediciones', description: '1 punto por edición publicada, sin contar el título inicial automático.'},
            {id: 'comentarios', description: '1 punto por comentario, incluidas justificaciones de rechazo y réplicas.'},
            {id: 'replicas', description: '3 puntos adicionales por réplica.'},
            {id: 'creacion-temas', description: '1 punto para el creador por cada otra cuenta que participa por primera vez editando, comentando o votando.'},
            {id: 'referencias', description: '3 puntos por nuevo bloque de documento y 1 por nueva nota al pie, sin premiar reutilizaciones.'},
            {id: 'datos', description: 'Cada edición que agrega o modifica datasets o visualizaciones suma 3 puntos. Si solo agrega o modifica bloques con consultas LCCA, suma 1 punto.'},
            {id: 'permanencia', description: 'Los puntos no se restan ni recalculan al borrar actividad, retirar votos o cambiar las categorías.'},
        ]};
}
export async function validateAreaIds(database: Database, ids: string[]) {
    const unique = [...new Set(ids)].sort();
    if (unique.length !== ids.length) throw new TopicActionError(400, 'Las categorías no pueden repetirse.');
    if (unique.length) {
        const areas = await database.selectFrom('category').select('id').where('kind', '=', 'area').where('id', 'in', unique).execute();
        if (areas.length !== unique.length) throw new TopicActionError(400, 'Una de las categorías no es válida.');
    }
    return unique;
}
export async function topicCategoryIds(database: Database, topicId: string) {
    return (await database.selectFrom('topic_category').select('category_id').where('topic_id', '=', topicId).orderBy('category_id').execute()).map(row => row.category_id);
}
export async function replaceTopicCategories(database: Transaction<DB>, topicId: string, ids: string[]) {
    await database.deleteFrom('topic_category').where('topic_id', '=', topicId).execute();
    if (ids.length) await database.insertInto('topic_category').values(ids.map(category_id => ({topic_id: topicId, category_id}))).execute();
}

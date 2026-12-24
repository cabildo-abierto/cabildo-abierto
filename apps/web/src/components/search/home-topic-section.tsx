import {useEffect, useState} from 'react';
import type {TopicListQuery} from '@cabildo-abierto/api';
import {LockSimpleIcon} from '@phosphor-icons/react';
import {TopicSearchResult} from '@/components/topic-search-result';
import {PageControls} from '@/components/ui/page-controls';
import {Spinner} from '@/components/ui/spinner';
import {useTopics} from '@/hooks/use-topics';
import {cn} from '@/lib/utils';

const limit = 20;

export function HomeTopicSection({search, visibility}: {search: string; visibility: NonNullable<TopicListQuery['visibility']>}) {
    const [page, setPage] = useState(0);
    const {data, isFetching, error} = useTopics({search, visibility, offset: page * limit, limit});
    const isPrivate = visibility === 'private';
    const pages = Math.ceil((data?.totalTopics ?? 0) / limit);

    useEffect(() => {
        if (data && page > 0 && page >= pages) setPage(Math.max(0, pages - 1));
    }, [data, page, pages]);

    if (isPrivate && !data?.totalTopics && !(page > 0 && isFetching)) {
        return error ? <p role="alert" className={cn('mt-8 text-center text-sm text-destructive')}>No pudimos cargar los temas privados.</p> : null;
    }
    return <section aria-label={isPrivate ? 'Temas privados' : 'Temas públicos'} aria-live="polite" aria-busy={isFetching}
        className={cn('mt-8 w-full space-y-4')}>
        {isPrivate && <h2 className={cn('flex items-center justify-center gap-1.5 text-sm font-medium')}>
            <LockSimpleIcon aria-hidden="true" className={cn('size-3.5 text-muted-foreground')}/>Temas privados
        </h2>}
        {isFetching && <div role="status" className={cn('flex justify-center')}><Spinner className={cn('size-8')}/><span className={cn('sr-only')}>Cargando…</span></div>}
        {error && <p className={cn('text-center text-sm text-destructive')}>{error.message}</p>}
        {!isFetching && !error && !data?.totalTopics && <p className={cn('text-center text-sm text-muted-foreground')}>
            {search ? 'No encontramos temas públicos para esta búsqueda.' : 'Todavía no hay temas públicos.'}
        </p>}
        {!!data?.results.length && <ul className={cn('grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3')}>
            {data.results.map(result => <li key={result.topic.id}><TopicSearchResult result={result}/></li>)}
        </ul>}
        {pages > 1 && <div className={cn('flex justify-center')}>
            <PageControls page={page} pages={pages} loading={isFetching} onPageChange={setPage}/>
        </div>}
    </section>;
}

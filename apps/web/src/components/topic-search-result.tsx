import Link from "next/link";
import {ChatCircleIcon, FileTextIcon, TableIcon, DatabaseIcon, LockSimpleIcon} from '@phosphor-icons/react';
import type {TopicListResult} from "@cabildo-abierto/api";
import {Card, CardContent} from "@/components/ui/card";
import {SearchSnippet} from '@/components/search/search-snippet';
import {cn} from '@/lib/utils';
import {UserIdentity} from '@/components/user-identity';
import {formatRelativeDate, formatTopicBlockDate} from '@/components/topic-block-date';
import {TopicAreas} from './topic-areas';
import {TopicConnectionSummary} from './topic-connection-summary';

export function TopicSearchResult({result: {topic, matches, connections}}: {result: TopicListResult}) {
    const result = matches[0];
    const ResultIcon = result?.kind === 'comment' ? ChatCircleIcon : result?.blockType === 'dataset' ? DatabaseIcon : result?.blockType === 'tabla' ? TableIcon : FileTextIcon;
    const resultType = result?.kind === 'comment' ? 'Comentario' : result?.blockType === 'dataset' ? 'Conjunto de datos' : 'Documento';
    return <div className={cn("block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>
        <Card className={cn("relative py-0 transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-muted/50 hover:shadow-sm active:translate-y-0 motion-reduce:transition-none")}>
            <CardContent className={cn("flex flex-col gap-2 px-4 py-4")}>
                <Link href={`/tema/${encodeURIComponent(topic.slug)}`} className={cn("font-medium after:absolute after:inset-0 after:rounded-xl")}>{topic.title}{topic.visibility === 'private' && <LockSimpleIcon aria-label="Tema privado" className={cn('ml-2 inline-block size-3.5 text-muted-foreground')}/>}</Link>
                {!!topic.categoryIds?.length && <TopicAreas ids={topic.categoryIds} compact/>}
                <TopicConnectionSummary connections={connections} hideZero/>
                {result && result.kind !== 'topic_title' && <>
                    {(result.attachmentTitle || result.kind === 'comment') && <span className={cn('flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground')}>
                        <ResultIcon className={cn('size-3.5 shrink-0')} role="img" aria-label={resultType}/>
                        {result.kind === 'comment' && <span>Comentario</span>}
                        {result.attachmentTitle && <span>{result.attachmentTitle}</span>}
                    </span>}
                    {result.kind === 'comment' && result.comment && <span className={cn('flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground')}>
                        <UserIdentity user={result.comment.author}/>
                        <time dateTime={result.comment.createdAt} title={formatTopicBlockDate(result.comment.createdAt)}>{formatRelativeDate(result.comment.createdAt)}</time>
                    </span>}
                    <SearchSnippet snippet={result.snippet}/>
                    {result.historical && <span className={cn('text-xs text-muted-foreground')}>Versión anterior</span>}
                </>}
            </CardContent>
        </Card>
    </div>;
}

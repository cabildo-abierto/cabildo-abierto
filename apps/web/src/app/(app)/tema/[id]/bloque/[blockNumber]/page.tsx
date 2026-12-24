"use client"

import {TopicFootnoteProvider} from "@/components/rich-text/topic-footnote-context";
import {useTopicRoute} from "@/components/topic-route-provider";

import {BackToTopicButton} from "@/components/back-to-topic-button";
import {cn} from "@/lib/utils";
import {useParams, useSearchParams} from "next/navigation";
import {useQuery} from "@tanstack/react-query";
import {useRef} from "react";
import type {TopicBlockOutput} from "@cabildo-abierto/api";
import {TopicLoadError} from "@/components/topic-load-error";
import {useTopicBlocks} from "@/hooks/use-topic-blocks";
import {dataViewRequest, DataViewRequestError} from "@/utils/react/data-view-request";
import {topicQueryOptions} from "@/utils/react/topic-query";
import {TopicLoading} from "@/components/topic-loading";
import {TopicConnectionCount} from "@/components/topic-connection-count";
import {TopicBlockPageContent} from "@/components/topic-block-page-content";

export default function TopicBlockPage() {
    const topic = useTopicRoute();
    const id = topic.id;
    const {blockNumber} = useParams<{blockNumber: string}>();
    const searchParams = useSearchParams();
    const blocksQuery = useTopicBlocks(id);
    const blockQuery = useQuery({
        ...topicQueryOptions,
        queryKey: ['topic', id, 'blocks', 'block', blockNumber],
        queryFn: async ({signal}) => {
            const {block} = await dataViewRequest<TopicBlockOutput>(`/topics/${encodeURIComponent(id)}/blocks/${encodeURIComponent(blockNumber)}`, {signal});
            if (!block) throw new DataViewRequestError("No encontramos el bloque.", 404);
            return block;
        },
    });
    const block = blockQuery.data;
    const initialBlock = useRef(block);
    if (!initialBlock.current && block) initialBlock.current = block;

    if (blocksQuery.error) return <TopicLoadError error={blocksQuery.error} onRetry={blocksQuery.refetch}/>;
    if (blockQuery.error) return <TopicLoadError error={blockQuery.error} onRetry={blockQuery.refetch} topicSlug={topic.slug}/>;
    if (blocksQuery.isPending || blockQuery.isPending || !initialBlock.current) return <TopicLoading/>;

    return <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[682px] flex-col gap-4 p-6">
        <header className={cn("flex flex-col items-start gap-4")}>
            <BackToTopicButton href={`/tema/${encodeURIComponent(topic.slug)}`}/>
            <div className={cn("w-full min-w-0")}>
                <p className="truncate text-sm font-medium text-muted-foreground" title={`${topic.title} · ${initialBlock.current.blockNumber}`}>
                    <span className="text-foreground">{topic.title}</span><span className="px-1.5" aria-hidden="true">·</span>{initialBlock.current.blockNumber}
                </p>
                <TopicConnectionCount topicId={topic.id} mode="reading"/>
            </div>
        </header>
        <TopicFootnoteProvider topicId={id} blocks={[...(blocksQuery.data?.blocks ?? []), ...(blocksQuery.data?.footnoteAttachments ?? [])]}><TopicBlockPageContent topicId={topic.id} initialBlock={initialBlock.current} latestBlock={block}
            initialHistoryOpen={searchParams.get("seccion") === "historial"}/></TopicFootnoteProvider>
    </div>;
}

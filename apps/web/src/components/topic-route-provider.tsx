"use client";

import {createContext, useContext, useEffect, type ReactNode} from "react";
import {useParams, usePathname} from "next/navigation";
import {useQuery, useQueryClient} from "@tanstack/react-query";
import type {TopicOutput, TopicSummary} from "@cabildo-abierto/api";
import {dataViewRequest} from "@/utils/react/data-view-request";
import {topicQueryOptions} from "@/utils/react/topic-query";
import {TopicLoading} from "@/components/topic-loading";
import {TopicLoadError} from "@/components/topic-load-error";
import {siteName} from "@/utils/metadata";

const TopicRouteContext = createContext<TopicSummary | null>(null);

export function useOptionalTopicRoute() {
    return useContext(TopicRouteContext);
}

export function useTopicRoute() {
    const topic = useContext(TopicRouteContext);
    if (!topic) throw new Error("Missing topic route provider");
    return topic;
}

export function TopicRouteProvider({children}: {children: ReactNode}) {
    const {id: slug} = useParams<{id: string}>();
    const pathname = usePathname();
    const queryClient = useQueryClient();
    const cached = queryClient.getQueryData<TopicSummary>(['topic', slug]);
    const reference = cached?.id ?? slug;
    const topicQuery = useQuery({
        ...topicQueryOptions,
        queryKey: ['topic', reference],
        staleTime: 30_000,
        queryFn: async ({signal}) => {
            const {topic} = await dataViewRequest<TopicOutput>(`/topics/${encodeURIComponent(reference)}`, {signal});
            // Reuse the first response when switching from an alias to the stable ID.
            if (reference !== topic.id) queryClient.setQueryData(['topic', topic.id], topic);
            return topic;
        },
    });
    const topic = topicQuery.data;
    const topicTitle = topicQuery.isError ? undefined : topic?.title;
    useEffect(() => {
        const editing = pathname.endsWith("/editar");
        const title = topicTitle ? `${editing ? "Editar: " : ""}${topicTitle}` : editing ? "Editar tema" : "Tema";
        document.title = `${title} | ${siteName}`;
    }, [topicTitle, pathname]);
    useEffect(() => {
        if (!topic || topic.slug === slug) return;
        queryClient.setQueryData(["topic", topic.slug], topic);
        const parts = pathname.split("/");
        parts[2] = encodeURIComponent(topic.slug);
        // Replacing browser history preserves the mounted editor and its draft.
        window.history.replaceState(null, "", parts.join("/") + window.location.search + window.location.hash);
    }, [topic, slug, pathname, queryClient]);
    if (topicQuery.error) return <TopicLoadError error={topicQuery.error} onRetry={topicQuery.refetch}/>;
    if (!topic) return <TopicLoading/>;
    return <TopicRouteContext.Provider value={topic}>{children}</TopicRouteContext.Provider>;
}

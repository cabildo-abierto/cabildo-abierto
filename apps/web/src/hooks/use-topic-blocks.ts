"use client";

import {useQuery} from '@tanstack/react-query';
import type {TopicBlocksOutput} from '@cabildo-abierto/api';
import {dataViewRequest} from '@/utils/react/data-view-request';
import {topicQueryOptions} from '@/utils/react/topic-query';

export function useTopicBlocks(topicId: string, enabled = true) {
    return useQuery({
        ...topicQueryOptions,
        queryKey: ['topic', topicId, 'blocks'],
        enabled,
        queryFn: ({signal}) => dataViewRequest<TopicBlocksOutput>(`/topics/${encodeURIComponent(topicId)}/blocks`, {signal}),
    });
}

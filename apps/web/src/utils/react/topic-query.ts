import {DataViewRequestError} from "@/utils/react/data-view-request";

export function isTopicNotFound(error: unknown) {
    return error instanceof DataViewRequestError && error.status === 404;
}

export const topicQueryOptions = {
    networkMode: "always",
    refetchOnReconnect: true,
    retry: (failures: number, error: Error) => failures < 1 && !isTopicNotFound(error),
} as const;

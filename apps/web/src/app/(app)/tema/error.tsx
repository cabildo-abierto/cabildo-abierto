"use client";

import {TopicLoadError} from "@/components/topic-load-error";

export default function TopicError({error, reset}: {error: Error; reset: () => void}) {
    return <TopicLoadError error={error} onRetry={reset}/>;
}

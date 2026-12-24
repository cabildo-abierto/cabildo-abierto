import {topicMetadataUrl} from "@/lib/topic-metadata-url";
import {cn} from "@/lib/utils";
import Link from "next/link";
import {PencilSimpleIcon} from "@phosphor-icons/react";
import type {TopicSummary} from "@cabildo-abierto/api";
import {Button} from "@/components/ui/button";

import {TopicAreas} from "@/components/topic-areas";

export function TopicTitle({topic, editing}: {topic: TopicSummary; editing: boolean}) {
    return <div className={cn("space-y-2")}><div className={cn("group/title flex w-fit items-center gap-2")}>
        <h1 className={cn("text-2xl font-semibold")}>{topic.title}</h1>
        {editing && <Button nativeButton={false}
            render={<Link href={topicMetadataUrl(topic.slug)}/>}
            variant="ghost" size="icon-xs"
            className={cn("shrink-0 opacity-0 transition-opacity group-hover/title:opacity-100 group-focus-within/title:opacity-100")}
            aria-label="Ver y editar metadatos" title="Editar metadatos">
            <PencilSimpleIcon/>
        </Button>}
    </div><TopicAreas ids={topic.categoryIds ?? []}/></div>;
}

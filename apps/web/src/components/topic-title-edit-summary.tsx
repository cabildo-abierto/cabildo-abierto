import {cn} from "@/lib/utils";
import type {TopicTitleEdit} from "@cabildo-abierto/api";
import {formatRelativeDate, formatTopicBlockDate} from "@/components/topic-block-date";
import {TopicAreas} from "@/components/topic-areas";
import {UserIdentity} from "@/components/user-identity";
export function TopicTitleEditSummary({edit}: {edit: TopicTitleEdit}) {
    return <header className={cn("min-w-0 space-y-2 pr-8")}>
        <div className={cn("flex flex-wrap items-start justify-between gap-x-3 gap-y-2")}>
            <div className={cn("min-w-0 space-y-0.5")}>
                <h2 className={cn("break-words text-sm font-semibold")}>{edit.title}</h2>
                <span className={cn("flex items-start gap-1 text-xs font-normal text-muted-foreground")}>
                    <span className={cn("min-w-0 break-all")}>{edit.slug}</span>
                </span>
            </div>
            {edit.status === "current" && <span className={cn("shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs font-normal text-muted-foreground")}>Metadatos vigentes</span>}
        </div>
        <TopicAreas ids={edit.categoryIds}/>
        <span className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal text-muted-foreground")}>
            <UserIdentity user={edit.author}/>
            <time dateTime={edit.createdAt} title={formatTopicBlockDate(edit.createdAt)}>Hace {formatRelativeDate(edit.createdAt)}</time>
        </span>
    </header>;
}

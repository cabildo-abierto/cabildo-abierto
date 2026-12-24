import type {Badge} from "@cabildo-abierto/api";
import {CategoryIcon} from "@/components/category-icon";
import {cn} from "@/lib/utils";

export function UserBadge({badge, className}: {badge: Badge; className?: string}) {
    return <span title={badge.categoryName} className={cn("inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary", className)}>
        <CategoryIcon categoryId={badge.categoryId} className={cn("size-[1.2em]")}/>{badge.name}
    </span>;
}

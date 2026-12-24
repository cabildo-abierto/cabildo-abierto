"use client";

import {XIcon} from "@phosphor-icons/react";
import {CategoryIcon} from "@/components/category-icon";
import {Button} from "@/components/ui/button";
import {useCategories} from "@/hooks/use-categories";
import {cn} from "@/lib/utils";

export function TopicAreas({ids, onRemove, disabled, compact = false}: {
    ids: string[];
    onRemove?: (id: string) => void;
    disabled?: boolean;
    compact?: boolean;
}) {
    const {data} = useCategories();
    if (!ids.length || !data) return null;
    const categories = data.categories.filter(category => ids.includes(category.id));
    const visible = compact && categories.length > 3 ? categories.slice(0, 2) : categories;
    const remaining = categories.length - visible.length;
    const badgeClass = cn("inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground",
        compact && "rounded px-1.5 text-[11px] leading-4");
    return <div className={cn("flex flex-wrap gap-1.5", compact && "gap-1")}>
        {visible.map(category => {
            const icon = <CategoryIcon categoryId={category.id} className={cn("size-3 shrink-0")}/>;
            if (!onRemove) return <span key={category.id} className={badgeClass}>
                {icon}{category.name}
            </span>;
            return <Button key={category.id} type="button" variant="secondary" size="sm" disabled={disabled}
                aria-label={`Quitar ${category.name}`} onClick={() => onRemove(category.id)}
                className={cn("group/area hover:text-destructive focus-visible:text-destructive")}>
                <span className={cn("group-hover/area:hidden group-focus-visible/area:hidden pointer-coarse:hidden")}>{icon}</span>
                <XIcon aria-hidden="true" className={cn("hidden size-3 group-hover/area:block group-focus-visible/area:block pointer-coarse:block")}/>
                {category.name}
            </Button>;
        })}
        {remaining > 0 && <span className={badgeClass}>{remaining} más</span>}
    </div>;
}

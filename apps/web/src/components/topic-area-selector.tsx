"use client";

import type {ReactNode} from "react";
import {PlusIcon} from "@phosphor-icons/react";
import {CategoryIcon} from "@/components/category-icon";
import {useCategories} from "@/hooks/use-categories";
import {Button} from "@/components/ui/button";
import {DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem} from "@/components/ui/dropdown-menu";
import {TopicAreas} from "@/components/topic-areas";
import {cn} from "@/lib/utils";

export function TopicAreaSelector({value, onChange, disabled = false, children}: {
    value: string[];
    onChange: (ids: string[]) => void;
    disabled?: boolean;
    children?: ReactNode;
}) {
    const {data, error} = useCategories();
    const available = data?.categories.filter(category => category.kind === "area" && !value.includes(category.id)) ?? [];
    return <div className={cn("space-y-2")}>
        <div className={cn(children && "grid grid-cols-2 gap-2 [&>button]:w-full max-sm:[&>button]:px-2")}>
            <DropdownMenu>
                <DropdownMenuTrigger aria-label="Agregar categoría" disabled={disabled || !available.length}
                    render={<Button type="button" variant="outline" className={cn("border-input bg-input/20 bg-clip-border")}/>}>
                    <PlusIcon aria-hidden="true"/>Categoría
                </DropdownMenuTrigger>
                <DropdownMenuContent className={cn("max-h-72 w-64")}>
                    {available.map(area => <DropdownMenuItem key={area.id} onClick={() => onChange([...value, area.id])}>
                        <CategoryIcon categoryId={area.id}/>{area.name}
                    </DropdownMenuItem>)}
                </DropdownMenuContent>
            </DropdownMenu>
            {children}
        </div>
        <TopicAreas ids={value} disabled={disabled} onRemove={id => onChange(value.filter(selected => selected !== id))}/>
        {error && <p role="alert" className={cn("text-xs text-destructive")}>{error.message}</p>}
    </div>;
}

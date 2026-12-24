"use client";

import {useEffect, useRef, useState} from "react";
import {CheckIcon, WarningCircleIcon, XIcon} from "@phosphor-icons/react";
import type {ExperienceGain} from "@cabildo-abierto/api";
import {Button} from "@/components/ui/button";
import {cn} from "@/lib/utils";

export type ToastOptions = {
    title: string;
    description?: string;
    variant?: "default" | "destructive";
    experience?: ExperienceGain[];
};

export function ToastItem({item, onDismiss}: {item: ToastOptions & {id: number}; onDismiss: (id: number) => void}) {
    const remaining = useRef(5000);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    useEffect(() => {
        if (hovered || focused) return;
        const started = performance.now();
        const timer = window.setTimeout(() => onDismiss(item.id), remaining.current);
        return () => { window.clearTimeout(timer); remaining.current = Math.max(0, remaining.current - (performance.now() - started)); };
    }, [hovered, focused, item.id, onDismiss]);
    return <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
        className={cn("pointer-events-auto relative rounded-lg border bg-background px-4 py-3 text-sm shadow-lg", item.variant === "destructive" && "border-destructive/50 text-destructive")}>
        <div role="status" className={cn("flex items-start gap-3 pr-6")}>
            {item.variant === "destructive" ? <WarningCircleIcon className={cn("size-5 shrink-0 text-destructive")} aria-hidden="true"/>
                : <CheckIcon className={cn("size-5 shrink-0 text-primary")} aria-hidden="true"/>}
            <div className={cn("min-w-0 flex-1")}>
                <p className={cn("font-medium")}>{item.title}</p>
                {item.description && <p className={cn("mt-1 text-xs text-muted-foreground")}>{item.description}</p>}
            </div>
        </div>
        <Button variant="ghost" size="icon" aria-label="Cerrar notificación" onClick={() => onDismiss(item.id)} className={cn("absolute top-2 right-2 size-6 text-muted-foreground")}><XIcon className={cn("size-3.5")}/></Button>
    </div>;
}

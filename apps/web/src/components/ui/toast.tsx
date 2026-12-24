"use client"

import {createContext, useCallback, useContext, useMemo, useState, type ReactNode} from "react";
import {useQueryClient} from "@tanstack/react-query";
import type {Badge} from "@cabildo-abierto/api";
import {EarnedBadgesDialog} from "@/components/earned-badges-dialog";
import {ToastItem, type ToastOptions} from "@/components/toast-item";
import {cn} from "@/lib/utils";

type ToastContextValue = {toast: (options: ToastOptions) => void};
const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({children}: {children: ReactNode}) {
    const queryClient = useQueryClient();
    const [toasts, setToasts] = useState<Array<ToastOptions & {id: number}>>([]);
    const [awards, setAwards] = useState<Array<{id: number; badges: Badge[]}>>([]);
    const dismissAward = useCallback(() => setAwards(current => current.slice(1)), []);
    const dismiss = useCallback((id: number) => setToasts(current => current.filter(item => item.id !== id)), []);
    const toast = useCallback((options: ToastOptions) => {
        const id = Date.now() + Math.random();
        if (options.variant === "destructive" || !options.experience?.length) {
            setToasts(current => [...current, {...options, id}]);
            return;
        }
        void queryClient.invalidateQueries({queryKey: ["user-profile"]});
        const badges = options.experience.flatMap(gain => gain.category.levels
            .filter(level => level.points > gain.previousPoints && level.points <= gain.points)
            .map(level => ({categoryId: gain.category.id, categoryName: gain.category.name, level: level.level, name: level.name})));
        if (badges.length) setAwards(current => [...current, {id, badges}]);
    }, [queryClient]);
    const value = useMemo(() => ({toast}), [toast]);
    return <ToastContext.Provider value={value}>
        {children}
        {awards[0] && <EarnedBadgesDialog key={awards[0].id} badges={awards[0].badges} onDismiss={dismissAward}/>}
        <div className={cn("pointer-events-none fixed right-4 bottom-4 z-[100] flex max-h-[calc(100dvh-2rem)] w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 overflow-y-auto")}>
            {toasts.map(item => <ToastItem key={item.id} item={item} onDismiss={dismiss}/>)}
        </div>
    </ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used inside ToastProvider");
    return context;
}

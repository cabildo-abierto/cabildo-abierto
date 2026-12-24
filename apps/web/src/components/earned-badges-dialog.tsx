"use client";

import {Dialog} from "@base-ui/react/dialog";
import {XIcon} from "@phosphor-icons/react";
import type {Badge} from "@cabildo-abierto/api";
import {CategoryIcon} from "@/components/category-icon";
import {ExperienceParticles} from "@/components/experience-particles";
import {Button} from "@/components/ui/button";
import {ScrollArea} from "@/components/ui/scroll-area";
import {cn} from "@/lib/utils";

export function EarnedBadgesDialog({badges, onDismiss}: {badges: Badge[]; onDismiss: () => void}) {
    return <Dialog.Root open onOpenChange={value => { if (!value) onDismiss(); }}>
        <Dialog.Portal>
            <Dialog.Backdrop className={cn("fixed inset-0 z-[110] bg-black/40 backdrop-blur-xs")}/>
            <Dialog.Popup className={cn("fixed left-1/2 top-1/2 z-[111] flex max-h-[85dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-2xl ring-1 ring-amber-400/30 outline-none")}>
                <header className={cn("relative shrink-0 overflow-hidden px-9 pt-6 pb-5 text-center")}>
                    <div aria-hidden="true" className={cn("absolute inset-0 bg-radial from-amber-400/15 via-transparent to-transparent")}/>
                    <ExperienceParticles/>
                    <Dialog.Title className={cn("relative text-xl font-semibold")}>{badges.length === 1 ? "¡Nueva insignia!" : "¡Nuevas insignias!"}</Dialog.Title>
                    <Dialog.Description className={cn("relative mt-2 text-sm leading-relaxed text-muted-foreground")}>
                        Gracias por tus aportes.
                    </Dialog.Description>
                    <Dialog.Close render={<Button variant="ghost" size="icon"/>} aria-label="Cerrar celebración" className={cn("absolute top-2 right-2")}><XIcon/></Dialog.Close>
                </header>
                <ScrollArea className={cn("min-h-0 flex-1")} viewportClassName={cn("max-h-[40dvh] px-6 pb-2")}>
                    <ul aria-label="Nuevas insignias" className={cn("space-y-2")}>
                        {badges.map((badge, index) => <li key={`${badge.categoryId}:${badge.level}`}
                            className={cn("badge-award-reveal flex items-center gap-3 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3")}
                            style={{animationDelay: `${index * 80}ms`}}>
                            <div className={cn("flex size-11 shrink-0 items-center justify-center rounded-full border border-amber-400/30 bg-amber-400/10 text-amber-700 dark:text-amber-300")}>
                                <CategoryIcon categoryId={badge.categoryId} weight="duotone" className={cn("size-6")}/>
                            </div>
                            <div className={cn("min-w-0")}><p className={cn("break-words text-sm font-semibold")}>{badge.name}</p><p className={cn("text-xs text-muted-foreground")}>{badge.categoryName}</p></div>
                        </li>)}
                    </ul>
                </ScrollArea>
                <footer className={cn("shrink-0 p-6 pt-4")}>
                    <Dialog.Close render={<Button className={cn("w-full")}/>}>Aceptar</Dialog.Close>
                </footer>
            </Dialog.Popup>
        </Dialog.Portal>
    </Dialog.Root>;
}

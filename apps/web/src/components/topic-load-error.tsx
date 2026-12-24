"use client";

import Link from "next/link";
import {ArrowClockwiseIcon, ArrowLeftIcon, CloudWarningIcon, FileMagnifyingGlassIcon, MagnifyingGlassIcon} from "@phosphor-icons/react";
import {Button} from "@/components/ui/button";
import {cn} from "@/lib/utils";
import {isTopicNotFound} from "@/utils/react/topic-query";

type TopicLoadErrorProps = {
    error: Error;
    onRetry: () => void;
    topicSlug?: string;
};

export function TopicLoadError({error, onRetry, topicSlug}: TopicLoadErrorProps) {
    const missing = isTopicNotFound(error);
    const Icon = missing ? FileMagnifyingGlassIcon : CloudWarningIcon;
    const subject = topicSlug ? "el bloque" : "el tema";
    const title = missing ? `No encontramos ${subject}` : `No pudimos cargar ${subject}`;
    const description = topicSlug
        ? "Volvé al tema para consultar la versión actual."
        : "Revisá el enlace. Si el tema es privado, necesitás entrar con una cuenta invitada.";

    return <section aria-labelledby="topic-error-title" className={cn("mx-auto flex min-h-[calc(100dvh-3rem)] max-w-lg flex-col items-center justify-center px-6 py-12 text-center sm:pb-28")}>
        <div aria-hidden="true" className={cn("relative mb-5 grid h-24 w-56 place-items-center")}>
            <div className={cn("absolute inset-0 bg-[radial-gradient(currentColor_1px,transparent_1px)] bg-size-[10px_10px] text-foreground/20 mask-radial-from-25% mask-radial-to-70%")}/>
            <div className={cn("relative grid size-16 -rotate-6 place-items-center rounded-2xl border bg-card shadow-sm", missing ? "text-muted-foreground" : "text-amber-700 dark:text-amber-400")}>
                <Icon weight="duotone" className={cn("size-9")}/>
            </div>
        </div>
        <div role="alert" className={cn("space-y-3")}>
            <h1 id="topic-error-title" className={cn("text-xl font-semibold tracking-tight sm:text-2xl")}>{title}</h1>
            <p className={cn("mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground")}>
                {missing ? description : "Ocurrió un error inesperado. Volvé a intentarlo en unos minutos."}
            </p>
        </div>
        <div className={cn("mt-6 flex flex-wrap justify-center gap-2")}>
            {!missing && <Button type="button" onClick={() => onRetry()} className={cn("h-9 gap-2 px-4")}>
                <ArrowClockwiseIcon aria-hidden="true"/>Reintentar
            </Button>}
            <Button nativeButton={false} render={<Link href={topicSlug ? `/tema/${encodeURIComponent(topicSlug)}` : "/"}/>}
                variant={missing ? "default" : "outline"} className={cn("h-9 gap-2 px-4")}>
                {topicSlug ? <><ArrowLeftIcon aria-hidden="true"/>Volver al tema</> : <><MagnifyingGlassIcon aria-hidden="true"/>Buscar temas</>}
            </Button>
        </div>
    </section>;
}

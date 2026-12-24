import {ChatCircleIcon, ChecksIcon, FilesIcon, PencilSimpleIcon} from "@phosphor-icons/react";
import type {UserProfile} from "@cabildo-abierto/api";
import {CategoryIcon} from "@/components/category-icon";
import {Card} from "@/components/ui/card";
import {cn} from "@/lib/utils";

const metrics = [
    ["edits", "Ediciones", PencilSimpleIcon],
    ["comments", "Comentarios", ChatCircleIcon],
    ["topics", "Temas creados", FilesIcon],
    ["votes", "Votos realizados", ChecksIcon],
] as const;

export function UserProfileStats({stats}: {stats: UserProfile["stats"]}) {
    return <>
        <section className={cn("space-y-3")}>
            <h2 className={cn("text-sm font-semibold")}>Especialidades</h2>
            {stats.specialties.length ? <ol className={cn("flex flex-wrap gap-2")}>
                {stats.specialties.map(category => <li key={category.id} className={cn("inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium")}>
                    <CategoryIcon categoryId={category.id} weight="duotone" className={cn("size-4 text-teal-700 dark:text-teal-300")}/>
                    {category.name}
                </li>)}
            </ol> : <p className={cn("text-sm text-muted-foreground")}>Sin especialidades todavía.</p>}
        </section>
        <section className={cn("space-y-3")}>
            <h2 className={cn("text-sm font-semibold")}>Actividad</h2>
            <Card className={cn("py-0")}>
                <dl className={cn("grid grid-cols-2 gap-px bg-border")}>
                    {metrics.map(([key, label, Icon]) => <div key={key} className={cn("flex flex-col justify-between gap-3 bg-card p-4 sm:p-5")}>
                        <dt className={cn("flex items-center gap-2 text-xs text-muted-foreground sm:text-sm")}>
                            <Icon aria-hidden="true" className={cn("hidden size-4 shrink-0 sm:block")}/>{label}
                        </dt>
                        <dd className={cn("break-all text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl")}>
                            {stats[key].toLocaleString("es-AR")}
                        </dd>
                    </div>)}
                </dl>
            </Card>
        </section>
    </>;
}

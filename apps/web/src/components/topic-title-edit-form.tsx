"use client";

import {topicMetadataUrl} from "@/lib/topic-metadata-url";
import {cn} from "@/lib/utils";

import {useId, useState, type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {useQueryClient} from "@tanstack/react-query";
import type {TopicSummary, CreateTopicMetadataEditInput, TopicTitleEditOutput} from "@cabildo-abierto/api";
import {canonicalizeTopicId} from "@cabildo-abierto/utils";
import {PencilSimpleIcon} from "@phosphor-icons/react";
import {post} from "@/utils/react/fetch";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";
import {AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogTrigger, AlertDialogCancel, AlertDialogFooter} from "@/components/ui/alert-dialog";

import {useToast} from "@/components/ui/toast";
import {TopicAreaSelector} from "@/components/topic-area-selector";

export function TopicTitleEditForm({topic}: {topic: TopicSummary}) {
    const {toast} = useToast();
    const fieldId = useId();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState(topic.title);
    const [categoryIds, setCategoryIds] = useState(topic.categoryIds ?? []);
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const slug = canonicalizeTopicId(title);
    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setError(null);
        const result = await post<CreateTopicMetadataEditInput, TopicTitleEditOutput>(`/topics/${encodeURIComponent(topic.id)}/edits`, {metadata: {title: title.trim(), categoryIds}, message: message.trim() || undefined});
        setSaving(false);
        if ("error" in result) { setError(result.error); return; }
        toast({title: "Se guardó la edición", experience: result.value.experience});
        void queryClient.invalidateQueries({queryKey: ["topics"]});
        await queryClient.invalidateQueries({queryKey: ["topic", topic.id]});
        await queryClient.invalidateQueries({queryKey: ["topic-title-edits", topic.id]});
        setOpen(false);
        router.push(topicMetadataUrl(result.value.edit.topic.slug, result.value.edit.id));
    };
    return <AlertDialog open={open} onOpenChange={value => {
        if (saving) return;
        setOpen(value);
        if (value) { setTitle(topic.title); setCategoryIds(topic.categoryIds ?? []); setMessage(""); setError(null); }
    }}>
        <AlertDialogTrigger render={<Button size="sm"/>}><PencilSimpleIcon/>Editar metadatos</AlertDialogTrigger>
        <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Editar metadatos</AlertDialogTitle><AlertDialogDescription>Proponé cambios al título y las categorías del tema.</AlertDialogDescription></AlertDialogHeader>
            <form onSubmit={event => void submit(event)} className={cn("space-y-4")}>
                <div className={cn("space-y-2")}>
                    <Label htmlFor={`${fieldId}-title`}>Título</Label>
                    <Input id={`${fieldId}-title`} value={title} onChange={event => setTitle(event.target.value)} minLength={3} maxLength={120} required disabled={saving}/>
                </div>
                <p className={cn("break-all text-xs text-muted-foreground")}>El URL: /tema/{slug}{topic.visibility === "private" ? `-${topic.id}` : ""}</p>
                <TopicAreaSelector value={categoryIds} onChange={setCategoryIds} disabled={saving}/>
                <div className={cn("space-y-2")}>
                    <Label htmlFor={`${fieldId}-message`}>Motivo</Label>
                    <Textarea id={`${fieldId}-message`} value={message} onChange={event => setMessage(event.target.value)} maxLength={500} disabled={saving}/>
                </div>
                {error && <p role="alert" className={cn("text-sm text-destructive")}>{error}</p>}
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={saving}>Cancelar</AlertDialogCancel>
                    <Button type="submit" disabled={saving || !slug || title.trim().length < 3 || (title.trim() === topic.title && JSON.stringify([...categoryIds].sort()) === JSON.stringify([...(topic.categoryIds ?? [])].sort()))}>{saving ? "Confirmando…" : "Confirmar"}</Button>
                </AlertDialogFooter>
            </form>
        </AlertDialogContent>
    </AlertDialog>;
}

"use client";
import {useState} from "react";
import {useQueryClient} from "@tanstack/react-query";
import {ArrowsLeftRightIcon} from "@phosphor-icons/react";
import type {UserProfile} from "@cabildo-abierto/api";
import {patch} from "@/utils/react/fetch";
import {CategoryIcon} from "@/components/category-icon";
import {UserBadge} from "@/components/user-badge";
import {DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import {Button} from "@/components/ui/button";
import {useToast} from "@/components/ui/toast";
import {cn} from "@/lib/utils";

export function UserProfileBadges({profile, ownProfile}: {profile: UserProfile; ownProfile: boolean}) {
    const [saving, setSaving] = useState(false);
    const queryClient = useQueryClient();
    const {toast} = useToast();
    const selectBadge = async (categoryId: string) => {
        setSaving(true);
        try {
            const result = await patch("/users/me/badge", {categoryId});
            if ("error" in result) throw new Error(result.error);
            await queryClient.invalidateQueries();
        } catch (error) {
            toast({title: error instanceof Error ? error.message : "No pudimos cambiar la insignia.", variant: "destructive"});
        } finally { setSaving(false); }
    };
    if (!profile.badges.length) return null;
    const current = profile.user.badge;
    if (!ownProfile) return current ? <UserBadge badge={current} className={cn("px-2 py-1 text-xs")}/> : null;
    return <DropdownMenu>
        <DropdownMenuTrigger disabled={saving} title="Elegir insignia"
            aria-label={current ? `Cambiar insignia actual, ${current.name}` : "Elegir insignia"}
            render={<Button variant="ghost" size="sm" className={cn("rounded bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary aria-expanded:bg-primary/20 aria-expanded:text-primary")}/>}>
            {current ? <UserBadge badge={current} className={cn("bg-transparent p-0 text-xs")}/> : "Elegir insignia"}
            <ArrowsLeftRightIcon aria-hidden="true" className={cn("ml-1 size-3.5")}/>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className={cn("max-h-72 min-w-48")}>
            <DropdownMenuRadioGroup value={current?.categoryId ?? ""} onValueChange={selectBadge}>
                {profile.badges.map(badge => <DropdownMenuRadioItem key={badge.categoryId} value={badge.categoryId}>
                    <CategoryIcon categoryId={badge.categoryId}/>{badge.name}
                </DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>;
}

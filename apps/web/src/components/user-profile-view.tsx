"use client";
import {useQuery} from "@tanstack/react-query";
import type {UserProfile} from "@cabildo-abierto/api";
import {get} from "@/utils/react/fetch";
import {useAuth} from "@/components/auth-provider";
import {UserProfileBadges} from "@/components/user-profile-badges";
import {UserProfileStats} from "@/components/user-profile-stats";
import {Spinner} from "@/components/ui/spinner";
import {cn} from "@/lib/utils";

function formatMemberSince(value: string) {
    const date = new Date(value);
    return date.toLocaleDateString("es-AR", {
        day: "numeric",
        month: "long",
        year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    });
}

export function UserProfileView({id}: {id: string}) {
    const {user} = useAuth();
    const profile = useQuery({queryKey: ["user-profile", id, user?.id ?? null], queryFn: async () => {
        const result = await get<UserProfile>(`/users/${encodeURIComponent(id)}`);
        if ("error" in result) throw new Error(result.error);
        return result.value;
    }});
    if (profile.isPending) return <div className={cn("flex min-h-[calc(100dvh-3rem)] items-center justify-center text-muted-foreground")}><Spinner aria-label="Cargando perfil" className={cn("size-7")}/></div>;
    if (profile.error) return <p role="alert" className={cn("p-6 text-sm text-destructive")}>{profile.error.message}</p>;
    const {user: {username, id: userId}, memberSince} = profile.data;
    return <article className={cn("mx-auto w-full max-w-2xl space-y-8 px-5 py-8 sm:space-y-10 sm:px-8 sm:py-14")}>
        <header className={cn("space-y-1.5 border-b pb-6 sm:pb-8")}>
            <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-2")}>
                <h1 className={cn("break-all text-xl font-semibold tracking-tight sm:text-2xl")}>
                    <span className={cn("font-normal text-muted-foreground")}>@</span>{username}
                </h1>
                <UserProfileBadges profile={profile.data} ownProfile={user?.id === userId}/>
            </div>
            {memberSince && <p className={cn("text-xs text-muted-foreground")}>
                    En Cabildo Abierto desde el <time dateTime={memberSince}>{formatMemberSince(memberSince)}</time>.
            </p>}
        </header>
        <UserProfileStats stats={profile.data.stats}/>
    </article>;
}

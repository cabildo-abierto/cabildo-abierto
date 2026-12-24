import Link from "next/link";
import {userProfileUrl} from "@/lib/user-profile-url";
import {UserBadge} from "@/components/user-badge";
import type {PublicUser} from "@cabildo-abierto/api";
import {cn} from "@/lib/utils";
export function UserIdentity({user, currentUserId}: {user: PublicUser; currentUserId?: string}) {
    return <span className={cn("inline-flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5")}>
        <Link href={userProfileUrl(user.username)} className={cn("relative z-10 truncate font-medium hover:underline underline-offset-2")}>
            {user.id === currentUserId ? "Vos" : `@${user.username}`}
        </Link>
        {user.badge && <UserBadge badge={user.badge}/>}
    </span>;
}

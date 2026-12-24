"use client"

import Link from "next/link";
import {userProfileUrl} from "@/lib/user-profile-url";
import {usePathname} from "next/navigation";
import {HouseIcon, SignOutIcon, UserCircleIcon} from "@phosphor-icons/react";
import {cn} from '@/lib/utils';
import {Button} from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {ThemePicker} from "@/components/theme-picker";
import {useAuth} from "@/components/auth-provider";
import {NewTopicButton} from "@/components/new-topic-button";
import {NotificationBell} from "@/components/notification-bell";

import {UserIdentity} from "@/components/user-identity";

export function Topbar() {
    const {user, logout} = useAuth();
    const pathname = usePathname();

    return <header className={cn('sticky top-0 z-40 flex h-12 w-full items-center justify-between bg-background/95 px-4 backdrop-blur sm:px-8')}>
        <div className={cn('flex items-center gap-1')}>
            {pathname !== "/" && <Button nativeButton={false} render={<Link href="/"/>} variant="ghost" size="sm" className={cn('-ml-1 border-0 sm:-ml-2')}>
                <HouseIcon/>
                Inicio
            </Button>}
        </div>
        <div className="flex items-center gap-1">
            <ThemePicker/>
            <NotificationBell/>
            <NewTopicButton/>
            {user ? (
                <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="sm"/>}>
                        <UserCircleIcon/>
                        {user.username}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-max min-w-32">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel><UserIdentity user={user}/></DropdownMenuLabel>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator/>
                        <DropdownMenuGroup>
                            <DropdownMenuItem render={<Link href={userProfileUrl(user.username)}/>}>
                                <UserCircleIcon/>Mi perfil
                            </DropdownMenuItem>
                            <DropdownMenuItem className="whitespace-nowrap" onClick={() => void logout()}>
                                <SignOutIcon/>
                                Cerrar sesión
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <Button nativeButton={false} render={<Link href="/iniciar-sesion"/>} variant="ghost" size="sm">
                    Iniciar sesión
                </Button>
            )}
        </div>
    </header>;
}

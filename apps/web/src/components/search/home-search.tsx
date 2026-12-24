"use client";

import {useState} from 'react';
import {XIcon} from '@phosphor-icons/react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {useAuth} from '@/components/auth-provider';
import {HomeTopicSection} from './home-topic-section';
import {useDebounce} from '@/utils/react/debounce';
import {cn} from '@/lib/utils';

export function HomeSearch() {
    const [search, setSearch] = useState('');
    const {user} = useAuth();
    const query = useDebounce(search.trim(), 250);
    return <main className={cn('mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-10 pb-8 sm:px-6 sm:pt-14')}>
        <section className={cn('mx-auto flex w-full max-w-xl animate-in flex-col gap-4 fade-in-0 slide-in-from-top-2 duration-500 motion-reduce:animate-none')}>
            <h1 className={cn('text-center text-2xl font-semibold')}>Cabildo Abierto</h1>
            <div className={cn('relative')}>
                <Input type="text" inputMode="search" autoComplete="off" maxLength={500} value={search}
                    onChange={event => setSearch(event.target.value)} placeholder="Buscá en Cabildo Abierto…"
                    className={cn('w-full pr-9')} aria-label="Buscar en temas, documentos, conjuntos de datos y comentarios"/>
                {search && <Button type="button" variant="ghost" size="icon-xs" className={cn('absolute top-1/2 right-2 -translate-y-1/2 rounded-full text-muted-foreground')}
                    onClick={() => setSearch('')} aria-label="Limpiar búsqueda" title="Limpiar búsqueda"><XIcon weight="bold"/></Button>}
            </div>
        </section>
        <HomeTopicSection key={`public-${query}`} search={query} visibility="public"/>
        {user && <HomeTopicSection key={`private-${user.id}-${query}`} search={query} visibility="private"/>}
    </main>;
}

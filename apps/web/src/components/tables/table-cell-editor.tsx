"use client";
import {useCallback, useState} from 'react';
import {Popover} from '@base-ui/react/popover';
import {RichTextEditor} from '@/components/rich-text/rich-text-editor';
import {cn} from '@/lib/utils';

export function TableCellEditor({initialClick, topicId, content, footnoteNumbers, onChange}: {
    initialClick?: {left: number; top: number};
    topicId: string; content: string; footnoteNumbers: ReadonlyMap<string, number>; onChange: (content: string) => void | boolean;
}) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const attachEditor = useCallback((element: HTMLDivElement | null) => {
        const table = element?.closest('table');
        setAnchor(table && table.offsetHeight <= window.innerHeight / 2 ? table : element?.closest<HTMLTableCellElement>('td, th') ?? element);
    }, []);
    const [toolbar, setToolbar] = useState<HTMLDivElement | null>(null);
    return <div ref={attachEditor}>
        <RichTextEditor initialClick={initialClick} topicId={topicId} content={content} footnoteNumbers={footnoteNumbers} toolbarContainer={toolbar} onChange={onChange} onDeleteEmpty={() => {}}/>
        <Popover.Root open={!!anchor} modal={false}>
            <Popover.Portal>
                <Popover.Positioner anchor={anchor} side="bottom" align="start" sideOffset={12} collisionPadding={12} className={cn('z-[60] max-w-[calc(100vw-1.5rem)]')}>
                    <Popover.Popup initialFocus={false} finalFocus={false} role="toolbar" aria-label="Editar celda" data-attachment-editor-popup className={cn('outline-none')}>
                        <div ref={setToolbar}/>
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    </div>;
}

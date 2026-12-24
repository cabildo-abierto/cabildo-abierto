"use client";

import {memo, useState} from 'react';
import {RichTextRenderer} from '@/components/rich-text/rich-text-renderer';
import {TableCellEditor} from './table-cell-editor';
import {cn} from '@/lib/utils';

export const EditableTableCell = memo(function EditableTableCell({content, row, column, active, disabled, topicId, footnoteNumbers, onActivate, onUpdate}: {
    content: string; row: number; column: number; active: boolean; disabled: boolean; topicId: string;
    footnoteNumbers: ReadonlyMap<string, number>;
    onActivate: (row: number, column: number) => void;
    onUpdate: (row: number, column: number, content: string) => void | boolean;
}) {
    const [initialClick, setInitialClick] = useState<{left: number; top: number}>();
    const activate = (point?: typeof initialClick) => {
        if (disabled) return;
        setInitialClick(point);
        onActivate(row, column);
    };
    return <div className={cn('rich-text-content min-h-10 min-w-20 text-xs [&_.ProseMirror]:text-xs [&_.ProseMirror]:leading-4')}>
        {active && !disabled ? <TableCellEditor initialClick={initialClick} topicId={topicId} content={content} footnoteNumbers={footnoteNumbers}
            onChange={next => onUpdate(row, column, next)}/>
            : <div role={disabled ? undefined : 'button'} tabIndex={disabled ? undefined : 0} aria-disabled={disabled || undefined}
                aria-label={`Editar ${row < 0 ? 'encabezado' : `fila ${row + 1}`} columna ${column + 1}`}
                className={cn('block min-h-10 w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/30', !disabled && 'cursor-text')}
                onClick={event => {
                    event.preventDefault();
                    activate(event.detail ? {left: event.clientX, top: event.clientY} : undefined);
                }}
                onKeyDown={event => {if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); activate();}}}>
                <RichTextRenderer content={content} linksEnabled={false} footnoteNumbers={footnoteNumbers}/>
            </div>}
    </div>;
});

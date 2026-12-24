import {useEffect, useRef, useState, type Dispatch, type SetStateAction} from "react";
import {history} from "prosemirror-history";
import type {EditorState} from "prosemirror-state";
import type {TopicEditState} from "@/components/topic-editor-state";
import {joinPreviousParagraph, splitParagraphs, type ParagraphSnapshot} from "@/components/rich-text/topic-paragraphs";

type Change = {before: ParagraphSnapshot; after: ParagraphSnapshot};

function matches(edit: TopicEditState, snapshot: ParagraphSnapshot) {
    return edit.activeBlockNumber === snapshot.activeBlockNumber && edit.blocks.length === snapshot.blocks.length
        && edit.blocks.every((block, index) => {
            const other = snapshot.blocks[index];
            return block.id === other.id && block.content === other.content && block.deleted === other.deleted
                && block.typeId === other.typeId && block.order === other.order;
        });
}

export function useTopicParagraphs(edit: TopicEditState, setEdit: Dispatch<SetStateAction<TopicEditState>>) {
    const past = useRef<Change[]>([]);
    const future = useRef<Change[]>([]);
    const [mount, setMount] = useState<{revision: number; snapshot?: ParagraphSnapshot}>({revision: 0});

    useEffect(() => {
        if (edit.activeBlockNumber === null) {
            past.current = [];
            future.current = [];
            setMount(current => current.snapshot ? {revision: current.revision} : current);
        }
    }, [edit.activeBlockNumber]);

    function restore(snapshot: ParagraphSnapshot) {
        setMount(current => ({revision: current.revision + 1, snapshot}));
        setEdit(current => ({...current, blocks: snapshot.blocks, activeBlockNumber: snapshot.activeBlockNumber}));
    }

    function commit(editor: EditorState, after: ParagraphSnapshot | null) {
        if (!after || !edit.activeBlockNumber) return false;
        // Preserve local typing history without retaining the mounted editor's event handlers.
        const before = {blocks: edit.blocks, activeBlockNumber: edit.activeBlockNumber, editor: editor.reconfigure({plugins: [history()]})};
        past.current = [...past.current.slice(-49), {before, after}];
        future.current = [];
        restore(after);
        return true;
    }

    function step(undo: boolean) {
        const [source, target] = undo ? [past, future] : [future, past];
        const change = source.current.at(-1);
        if (!change || !matches(edit, undo ? change.after : change.before)) return false;
        source.current.pop();
        target.current.push(change);
        restore(undo ? change.before : change.after);
        return true;
    }

    return {
        revision: mount.revision,
        initial: mount.snapshot?.blocks === edit.blocks ? mount.snapshot.editor : undefined,
        split: (before: EditorState, next: EditorState, pasted: boolean) => commit(before, splitParagraphs(edit, before, next, pasted)),
        join: (editor: EditorState) => commit(editor, joinPreviousParagraph(edit, editor)),
        undo: () => step(true),
        redo: () => step(false),
    };
}

export type TopicParagraphs = ReturnType<typeof useTopicParagraphs>;

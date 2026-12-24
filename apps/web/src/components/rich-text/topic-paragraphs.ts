import type {Node} from "prosemirror-model";
import {EditorState, Selection, TextSelection} from "prosemirror-state";
import {isAttachmentBlock} from "@cabildo-abierto/utils";
import {blockContentIsInvalid} from "../topic-block-content-validation";
import {normalizeTopicBlockOrders} from "../topic-block-order";
import {emptyParagraph, type TopicEditState, type WorkingBlock} from "../topic-editor-state";
import {richTextDocumentFromString, richTextSchema, serializeRichTextDocument} from "./rich-text-schema";

export type ParagraphSnapshot = {
    blocks: WorkingBlock[];
    activeBlockNumber: string;
    editor: EditorState;
};

function singleParagraph(doc: Node) {
    return doc.childCount === 1 && doc.firstChild?.type === richTextSchema.nodes.paragraph;
}

export function splitParagraphs(edit: TopicEditState, before: EditorState, next: EditorState, pasted: boolean): ParagraphSnapshot | null {
    const original = edit.blocks.find(block => block.blockNumber === edit.activeBlockNumber);
    if (!original) return null;
    const parts: WorkingBlock[] = [];
    let focus: Omit<ParagraphSnapshot, "blocks"> | undefined;
    let reused = false;
    const selected = next.selection.$head.index(0);
    // Enter at the start inserts a blank above the existing text, keeping its identity.
    const insertBefore = !pasted && singleParagraph(before.doc) && next.doc.childCount === 2
        && !next.doc.firstChild!.content.size && next.doc.lastChild!.content.size > 0;
    next.doc.forEach((node, offset, index) => {
        const doc = richTextSchema.node("doc", null, node);
        const active = insertBefore ? index === 0 : index === selected;
        const content = serializeRichTextDocument(doc);
        if (!content && (!active || pasted)) return;
        const keep = !reused && !!content;
        const block = keep ? {...original, content: doc.eq(before.doc) ? original.content : content} : {...emptyParagraph(), content};
        reused ||= keep;
        parts.push(block);
        if (active) {
            const selection = insertBefore ? Selection.atStart(doc) : Selection.near(doc.resolve(next.selection.head - offset));
            focus = {activeBlockNumber: block.blockNumber, editor: EditorState.create({doc, selection, storedMarks: next.storedMarks})};
        }
    });
    if (!reused || parts.some(block => block.content && blockContentIsInvalid(block))) return null;
    if (!focus) {
        const last = parts[parts.length - 1];
        const doc = richTextDocumentFromString(last.content);
        focus = {activeBlockNumber: last.blockNumber, editor: EditorState.create({doc, selection: Selection.atEnd(doc)})};
    }
    const blocks = edit.blocks.flatMap(block => block === original ? parts : [block]);
    return {...focus, blocks: normalizeTopicBlockOrders(blocks, edit.savedBlocks)};
}

export function joinPreviousParagraph(edit: TopicEditState, editor: EditorState): ParagraphSnapshot | null {
    const {selection} = editor;
    if (!(selection instanceof TextSelection) || !selection.empty || selection.head !== 1 || !singleParagraph(editor.doc)) return null;
    const visible = edit.blocks.filter(block => !block.deleted && !isAttachmentBlock(block.typeId));
    const index = visible.findIndex(block => block.blockNumber === edit.activeBlockNumber);
    const previous = visible[index - 1];
    if (!previous || previous.typeId !== "parrafo") return null;
    const current = visible[index];
    const left = richTextDocumentFromString(previous.content);
    if (!singleParagraph(left)) return null;
    const paragraph = left.firstChild!;
    const doc = richTextSchema.node("doc", null, paragraph.copy(paragraph.content.append(editor.doc.firstChild!.content)));
    const saved = edit.savedBlocks.find(block => block.blockNumber === previous.blockNumber);
    // Rejoining a split plain-text block should not create a formatting-only edit.
    const content = saved && doc.eq(richTextDocumentFromString(saved.content)) ? saved.content : serializeRichTextDocument(doc);
    const merged = doc.eq(left) ? previous : {...previous, content};
    if (blockContentIsInvalid(merged)) return null;
    const blocks = edit.blocks.flatMap(block => {
        if (block === previous) return [merged];
        if (block !== current) return [block];
        return current.isNew ? [] : [{...block, deleted: true}];
    });
    return {
        blocks: normalizeTopicBlockOrders(blocks, edit.savedBlocks),
        activeBlockNumber: previous.blockNumber,
        editor: EditorState.create({doc, selection: TextSelection.create(doc, paragraph.content.size + 1)}),
    };
}

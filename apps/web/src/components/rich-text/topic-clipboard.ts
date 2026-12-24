import {Fragment, Slice, type Mark, type Node} from "prosemirror-model";
import type {EditorView} from "prosemirror-view";
import {richTextSchema as schema} from "./rich-text-schema";

const listMarker = /^([ \t]*)(?:[-*+•]|(\d{1,9})[.)])[ \t]+(.+)$/;

function parseList(lines: string[], marks: readonly Mark[]): Node[] {
    const items = lines.map(line => {
        const [, indent, number, text] = listMarker.exec(line)!;
        return {indent: indent.replaceAll("\t", "    ").length, number: number ? Number(number) : null, text};
    });
    let index = 0;
    function readList(depth: number): Node {
        const {indent, number} = items[index];
        const children: Node[] = [];
        while (index < items.length) {
            const item = items[index];
            if (item.indent !== indent || (item.number === null) !== (number === null)) break;
            index++;
            const content = [schema.node("paragraph", null, schema.text(item.text, marks))];
            while (depth < 63 && index < items.length && items[index].indent > indent) content.push(readList(depth + 1));
            children.push(schema.node("list_item", null, content));
        }
        return number === null ? schema.node("bullet_list", null, children) : schema.node("ordered_list", {order: number}, children);
    }
    const lists: Node[] = [];
    while (index < items.length) lists.push(readList(0));
    return lists;
}

// Plain text uses blank lines as paragraph boundaries. Rich HTML stays with ProseMirror.
export function topicClipboardSlice(text: string, marks: readonly Mark[]): Slice {
    const blocks: Node[] = [];
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    for (let start = 0; start < lines.length;) {
        if (!lines[start].trim()) { start++; continue; }
        const list = listMarker.test(lines[start]);
        let end = start + 1;
        while (end < lines.length && lines[end].trim() && listMarker.test(lines[end]) === list) end++;
        const group = lines.slice(start, end);
        if (list) blocks.push(...parseList(group, marks));
        else {
            const inline: Node[] = [];
            group.forEach((line, i) => {
                if (i) inline.push(schema.node("hard_break"));
                inline.push(schema.text(line, marks));
            });
            blocks.push(schema.node("paragraph", null, inline));
        }
        start = end;
    }
    if (!blocks.length) return text ? new Slice(Fragment.from(schema.text(text, marks)), 0, 0) : Slice.empty;
    // Open paragraph edges join the text on either side of the selection. Lists stay intact.
    return Slice.maxOpen(Fragment.from(blocks));
}

// ProseMirror opens clipboard slices down to their text. Outside a list this
// would merge the first and last items into the surrounding paragraph.
export function preserveListEdges(slice: Slice, view: EditorView) {
    if (view.state.selection.$from.depth !== 1) return slice;
    const {content, openStart, openEnd} = slice;
    return new Slice(content, content.firstChild?.isTextblock ? openStart : 0, content.lastChild?.isTextblock ? openEnd : 0);
}

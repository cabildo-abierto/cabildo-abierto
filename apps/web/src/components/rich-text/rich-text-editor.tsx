"use client";

import {lccaValueNodeView, type LccaValueMount} from "./lcca-value-node-view";
import {LccaValue} from "./lcca-value";
import {parseLccaValueAttrs, footnoteLabel} from "@cabildo-abierto/utils";
import {footnoteNodeAttrs} from "./rich-text-schema";

import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {EditorState, NodeSelection, TextSelection, type Command} from "prosemirror-state";
import {EditorView} from "prosemirror-view";
import {baseKeymap, toggleMark, chainCommands, splitBlockKeepMarks} from "prosemirror-commands";
import {splitListItemKeepMarks, liftListItem, sinkListItem} from "prosemirror-schema-list";
import type {TopicParagraphs} from "@/hooks/use-topic-paragraphs";
import {topicClipboardSlice, preserveListEdges} from "./topic-clipboard";
import {activeListType} from "./rich-text-lists";
import {history, redo, undo} from "prosemirror-history";
import {keymap} from "prosemirror-keymap";
import {isRichTextEmpty, richTextPlainText} from "@cabildo-abierto/utils";
import type {AttachmentInsertionAction} from "@/components/attachments/attachment-insertion-picker";
import {RichTextFloatingToolbar, type RichTextToolbarState} from "@/components/rich-text/rich-text-floating-toolbar";
import {richTextDocumentFromString, richTextSchema, serializeRichTextDocument} from "@/components/rich-text/rich-text-schema";

const insertLineBreak: Command = (state, dispatch) => {
    dispatch?.(state.tr.replaceSelectionWith(richTextSchema.nodes.hard_break.create()).scrollIntoView());
    return true;
};

function selectedLink(view: EditorView, from: number, to: number): RichTextToolbarState["link"] {
    let link: RichTextToolbarState["link"] = null;
    view.state.doc.nodesBetween(from, to, node => {
        if (link || !node.isText) return;
        const internal = richTextSchema.marks.internal_link.isInSet(node.marks);
        const external = richTextSchema.marks.external_link.isInSet(node.marks);
        if (internal) link = {type: "internal", topicId: internal.attrs.topicId as string};
        if (external) link = {type: "external", href: external.attrs.href as string};
    });
    return link;
}

function toolbarState(view: EditorView): RichTextToolbarState | null {
    const {from, to} = view.state.selection;
    if (view.state.selection instanceof NodeSelection && view.state.selection.node.type === richTextSchema.nodes.lcca_value) {
        return {from, to, hasSelection: false, bold: false, italic: false, listType: null, link: null, footnote: null,
            lccaValue: parseLccaValueAttrs(view.state.selection.node.attrs), openLccaValueEditor: false,
            openLinkPicker: false, openFootnoteEditor: false};
    }
    if (view.state.selection instanceof NodeSelection && view.state.selection.node.type === richTextSchema.nodes.footnote) {
        return {
            lccaValue: null, openLccaValueEditor: false,
            from,
            to,
            hasSelection: false,
            bold: false,
            italic: false,
            listType: null,
            link: null,
            footnote: footnoteNodeAttrs(view.state.selection.node.attrs),
            openLinkPicker: false,
            openFootnoteEditor: false,
        };
    }
    if (!(view.state.selection instanceof TextSelection)) return null;
    const hasSelection = from !== to;
    const marks = hasSelection ? null : view.state.storedMarks ?? view.state.selection.$from.marks();
    return {
        lccaValue: null, openLccaValueEditor: false,
        from,
        to,
        hasSelection,
        listType: activeListType(view.state.selection),
        bold: hasSelection
            ? view.state.doc.rangeHasMark(from, to, richTextSchema.marks.bold)
            : Boolean(richTextSchema.marks.bold.isInSet(marks ?? [])),
        italic: hasSelection
            ? view.state.doc.rangeHasMark(from, to, richTextSchema.marks.italic)
            : Boolean(richTextSchema.marks.italic.isInSet(marks ?? [])),
        link: hasSelection ? selectedLink(view, from, to) : null,
        footnote: null,
        openLinkPicker: false,
        openFootnoteEditor: false,
    };
}

export function RichTextEditor({initialClick, paragraphs, topicId, content, footnoteNumbers, toolbarContainer, onChange, onDeleteEmpty, documentInsertion, datasetInsertion, onInsertVisualization, onInsertImage, onInsertTable}: {
    initialClick?: {left: number; top: number}
    paragraphs?: TopicParagraphs
    topicId?: string
    content: string
    footnoteNumbers?: ReadonlyMap<string, number>
    onInsertTable?: () => void
    onInsertImage?: () => void
    onInsertVisualization?: () => void
    datasetInsertion?: AttachmentInsertionAction
    documentInsertion?: AttachmentInsertionAction
    toolbarContainer: HTMLElement | null
    onChange: (content: string) => void | boolean
    onDeleteEmpty: () => void
}) {
    const mountRef = useRef<HTMLDivElement>(null);
    const paragraphsRef = useRef(paragraphs);
    paragraphsRef.current = paragraphs;
    const initialClickRef = useRef(initialClick);
    const initialContentRef = useRef(content);
    const toolbarElementRef = useRef<HTMLDivElement | null>(null);
    const onChangeRef = useRef(onChange);
    const onDeleteEmptyRef = useRef(onDeleteEmpty);
    const footnoteNumbersRef = useRef(footnoteNumbers);
    const [lccaViews, setLccaViews] = useState<LccaValueMount[]>([]);
    const [view, setView] = useState<EditorView | null>(null);
    const [toolbar, setToolbar] = useState<RichTextToolbarState | null>(null);
    onChangeRef.current = onChange;
    onDeleteEmptyRef.current = onDeleteEmpty;
    footnoteNumbersRef.current = footnoteNumbers;

    useEffect(() => {
        mountRef.current?.querySelectorAll<HTMLElement>("[data-footnote-id]").forEach(element => {
            const label = element.querySelector("sup");
            if (label) label.textContent = String(footnoteNumbers?.get(element.dataset.footnoteId ?? "") ?? "*");
        });
    }, [content, footnoteNumbers, view]);

    useEffect(() => {
        if (!mountRef.current) return;
        const initial = paragraphsRef.current?.initial;
        const redoEdit = chainCommands(() => paragraphsRef.current?.redo() ?? false, redo);
        const plugins = [
            history(),
            keymap({
                "Mod-b": toggleMark(richTextSchema.marks.bold),
                "Mod-i": toggleMark(richTextSchema.marks.italic),
                "Mod-z": chainCommands(undo, () => paragraphsRef.current?.undo() ?? false),
                "Mod-y": redoEdit,
                "Mod-Shift-z": redoEdit,
                Enter: (state, dispatch, view) => {
                    if (state.selection instanceof TextSelection && activeListType(state.selection)) {
                        return chainCommands(splitListItemKeepMarks(richTextSchema.nodes.list_item), liftListItem(richTextSchema.nodes.list_item))(state, dispatch, view);
                    }
                    return (paragraphsRef.current ? splitBlockKeepMarks : insertLineBreak)(state, dispatch, view);
                },
                "Shift-Enter": insertLineBreak,
                Tab: sinkListItem(richTextSchema.nodes.list_item),
                "Shift-Tab": liftListItem(richTextSchema.nodes.list_item),
                Backspace: state => {
                    if (state.selection instanceof TextSelection && activeListType(state.selection)) return false;
                    if (paragraphsRef.current?.join(state)) return true;
                    if (!isRichTextEmpty(serializeRichTextDocument(state.doc))) return false;
                    onDeleteEmptyRef.current();
                    return true;
                },
            }),
            keymap(baseKeymap),
        ];
        const editor = new EditorView(mountRef.current, {
            state: initial?.reconfigure({plugins}) ?? EditorState.create({
                doc: richTextDocumentFromString(initialContentRef.current), plugins,
            }),
            clipboardTextParser: paragraphsRef.current ? (text, context) => topicClipboardSlice(text, context.marks()) : undefined,
            transformPasted: paragraphsRef.current ? preserveListEdges : undefined,
            attributes: {
                class: "m-0 min-h-5 whitespace-pre-wrap break-words p-0 text-sm leading-relaxed outline-none",
                role: "textbox",
                "aria-multiline": "true",
                "aria-label": "Contenido del párrafo",
            },
            nodeViews: {
                lcca_value: lccaValueNodeView(mount => setLccaViews(current => {
                    const index = current.findIndex(item => item.dom === mount.dom);
                    return index < 0 ? [...current, mount] : current.map((item, i) => i === index ? mount : item);
                }), dom => setLccaViews(current => current.filter(item => item.dom !== dom)), () => {
                    const nextToolbar = toolbarState(editor);
                    if (nextToolbar) setToolbar({...nextToolbar, openLccaValueEditor: true});
                }),
                footnote: node => {
                    // Keep the atom on the text baseline; only its label is superscript.
                    const dom = document.createElement("span");
                    dom.className = "ml-0.5 inline-block cursor-pointer align-baseline font-medium leading-none";
                    dom.contentEditable = "false";
                    const label = document.createElement("sup");
                    dom.appendChild(label);
                    const render = (attrs: ReturnType<typeof footnoteNodeAttrs>) => {
                        const {id} = attrs;
                        const noteContent = footnoteLabel(attrs);
                        dom.dataset.footnote = JSON.stringify(attrs);
                        dom.dataset.footnoteId = id;
                        dom.dataset.footnoteContent = noteContent;
                        dom.title = noteContent;
                        label.textContent = String(footnoteNumbersRef.current?.get(id) ?? "*");
                    };
                    render(footnoteNodeAttrs(node.attrs));
                    return {
                        dom,
                        update: nextNode => {
                            if (nextNode.type !== richTextSchema.nodes.footnote) return false;
                            render(footnoteNodeAttrs(nextNode.attrs));
                            return true;
                        },
                        ignoreMutation: () => true,
                    };
                },
            },
            handleDOMEvents: {
                focus: view => {
                    setToolbar(toolbarState(view));
                    return false;
                },
                click: (view, event) => {
                    const target = event.target;
                    if (!(target instanceof Element)) return false;
                    const footnote = target.closest<HTMLElement>("[data-footnote-id]");
                    if (footnote && view.dom.contains(footnote)) {
                        event.preventDefault();
                        const position = view.posAtDOM(footnote, 0);
                        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, position)));
                        const nextToolbar = toolbarState(view);
                        if (nextToolbar) setToolbar({...nextToolbar, openFootnoteEditor: true});
                        return true;
                    }
                    const link = target.closest("a");
                    if (!link || !view.dom.contains(link)) return false;
                    event.preventDefault();
                    const from = view.posAtDOM(link, 0);
                    const to = view.posAtDOM(link, link.childNodes.length);
                    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, to)));
                    const nextToolbar = toolbarState(view);
                    if (nextToolbar) setToolbar({...nextToolbar, openLinkPicker: true});
                    return true;
                },
            },
            dispatchTransaction(transaction) {
                const nextState = editor.state.apply(transaction);
                if (transaction.docChanged) {
                    // Older topics can contain several paragraphs in one block. Leave them
                    // together until a transaction changes their top-level structure.
                    if (paragraphsRef.current && nextState.doc.childCount > 1
                        && nextState.doc.childCount !== editor.state.doc.childCount) {
                        paragraphsRef.current.split(editor.state, nextState, Boolean(transaction.getMeta("paste")));
                        return;
                    }
                    const serialized = serializeRichTextDocument(nextState.doc);
                    if (richTextPlainText(serialized).length > 20_000 || serialized.length > 100_000) return;
                    if (onChangeRef.current(serialized) === false) return;
                }
                editor.updateState(nextState);
                setToolbar(toolbarState(editor));
            },
        });
        setView(editor);
        const click = initialClickRef.current;
        if (click) {
            const bounds = editor.dom.getBoundingClientRect();
            const hit = editor.posAtCoords({
                left: Math.max(bounds.left, Math.min(click.left, bounds.right - 1)),
                top: Math.max(bounds.top, Math.min(click.top, bounds.bottom - 1)),
            });
            if (hit) editor.dispatch(editor.state.tr.setSelection(TextSelection.near(editor.state.doc.resolve(hit.pos))));
        }
        editor.focus();
        if (initial) editor.dispatch(editor.state.tr.scrollIntoView());
        setToolbar(toolbarState(editor));

        const closeOnOutsidePointer = (event: PointerEvent) => {
            const target = event.target as Node;
            if (target instanceof Element && target.closest("[data-attachment-editor-popup]")) return;
            if (!editor.dom.contains(target) && !toolbarElementRef.current?.contains(target)) setToolbar(null);
        };
        document.addEventListener("pointerdown", closeOnOutsidePointer);
        return () => {
            document.removeEventListener("pointerdown", closeOnOutsidePointer);
            editor.destroy();
            setView(null);
        };
    }, []);

    return <div className="relative" draggable={false} onDragStart={event => event.stopPropagation()} onMouseDown={event => event.stopPropagation()}>
        <div ref={mountRef} className="relative"/>
        {lccaViews.map(item => createPortal(<LccaValue attrs={item.attrs} onSelect={topicId ? item.select : undefined}/>, item.dom, item.id))}
        {view && toolbar && toolbarContainer && createPortal(<RichTextFloatingToolbar
            topicId={topicId}
            view={view}
            state={toolbar}
            documentInsertion={documentInsertion} datasetInsertion={datasetInsertion} onInsertVisualization={onInsertVisualization} onInsertImage={onInsertImage} onInsertTable={onInsertTable}
            toolbarRef={element => { toolbarElementRef.current = element; }}
        />, toolbarContainer)}
    </div>;
}

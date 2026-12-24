export function topicMetadataUrl(slug: string, editId?: string, commentId?: string) {
    const query = commentId ? `?comentario=${encodeURIComponent(commentId)}` : "";
    const hash = editId ? `#propuesta-${encodeURIComponent(editId)}` : "";
    return `/tema/${encodeURIComponent(slug)}/meta${query}${hash}`;
}

export function userProfileUrl(username: string) {
    return `/usuario/${encodeURIComponent(username)}`;
}

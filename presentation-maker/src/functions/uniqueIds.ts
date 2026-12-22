export function uniqueIds(items: { id: string }[]) {
    return new Set(items.map((item) => item.id)).size === items.length;
}

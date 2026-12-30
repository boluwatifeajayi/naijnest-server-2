export const escapeRegex = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Case-insensitive match on the whole value. Escaped, as area names can hold brackets: "Ikeja (non-GRA)"
export const exactMatch = (value: unknown): RegExp => new RegExp(`^${escapeRegex(String(value))}$`, 'i');

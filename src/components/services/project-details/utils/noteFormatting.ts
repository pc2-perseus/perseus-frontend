import _ from "lodash";

export function escapeHtml(value: string): string {
    return _.escape(value);
}

export function stripTrailingUrlPunctuation(value: string): {
    url: string;
    trailing: string;
} {
    const match = value.match(/[),.!?:;]+$/);

    if (match === null) {
        return { url: value, trailing: "" };
    }

    return {
        url: value.slice(0, -match[0].length),
        trailing: match[0],
    };
}

export function hasRichNoteText(note: string | null): boolean {
    if (note === null) {
        return false;
    }

    const mentionRegex = /@(\w+)/g;
    const urlRegex = /\b(?:https?:\/\/|www\.)[^\s<]+/g;

    return mentionRegex.test(note) || urlRegex.test(note);
}

export function formatRichNoteText(
    note: string | null,
    username?: string
): string {
    if (note === null) {
        return "";
    }

    const richTextRegex = /@(\w+)|\b(?:https?:\/\/|www\.)[^\s<]+/g;
    let formattedNote = "";
    let lastIndex = 0;

    for (const match of note.matchAll(richTextRegex)) {
        const matchedText = match[0];
        const matchIndex = match.index ?? 0;
        const matchedUsername = match[1];

        formattedNote += escapeHtml(note.slice(lastIndex, matchIndex));

        if (matchedUsername === undefined) {
            const { url, trailing } = stripTrailingUrlPunctuation(matchedText);
            const href = url.startsWith("www.") ? `https://${url}` : url;

            formattedNote += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>${escapeHtml(trailing)}`;
        } else if (matchedUsername === username) {
            formattedNote += `<em><strong>@${escapeHtml(matchedUsername)}</strong></em>`;
        } else {
            formattedNote += `<em>@${escapeHtml(matchedUsername)}</em>`;
        }

        lastIndex = matchIndex + matchedText.length;
    }

    return `${formattedNote}${escapeHtml(note.slice(lastIndex))}`;
}

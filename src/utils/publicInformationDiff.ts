import PublicInformation from "../interfaces/PublicInformation.ts";
import arrayEquals from "./arrayEquals.ts";

function formatValue(value: string | boolean | null | string[]): string {
    return JSON.stringify(value);
}

export default function publicInformationDiff(
    oldInfo: PublicInformation | null | undefined,
    newInfo: PublicInformation | null | undefined
): string[] {
    if (oldInfo == null && newInfo == null) {
        return [];
    }

    if (oldInfo == null) {
        return ["Added public information."];
    }

    if (newInfo == null) {
        return ["Removed public information."];
    }

    const diff: string[] = [];

    if (oldInfo.approval !== newInfo.approval) {
        diff.push(
            `Public information approval: from ${formatValue(
                oldInfo.approval
            )} to ${formatValue(newInfo.approval)}`
        );
    }

    if (oldInfo.title !== newInfo.title) {
        diff.push(
            `Public information title: from ${formatValue(
                oldInfo.title
            )} to ${formatValue(newInfo.title)}`
        );
    }

    if (oldInfo.description !== newInfo.description) {
        diff.push(
            `Public information description: from ${formatValue(
                oldInfo.description
            )} to ${formatValue(newInfo.description)}`
        );
    }

    if (oldInfo.rejection_reason !== newInfo.rejection_reason) {
        diff.push(
            `Public information rejection reason: from ${formatValue(
                oldInfo.rejection_reason
            )} to ${formatValue(newInfo.rejection_reason)}`
        );
    }

    if (!arrayEquals(oldInfo.links, newInfo.links)) {
        diff.push(
            `Public information links: from ${formatValue(
                oldInfo.links
            )} to ${formatValue(newInfo.links)}`
        );
    }

    return diff;
}

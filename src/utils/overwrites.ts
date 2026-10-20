import ResourceValue from "../interfaces/ResourceValue.ts";
import ResourceValueOverwrite from "../interfaces/ResourceValueOverwrite.ts";

interface Overwrite {
    type: ResourceValueOverwrite["type"];
    start: string;
    end: string;
    value: string | number | null;
}

function byStart(ov1: Overwrite, ov2: Overwrite): number {
    return new Date(ov1.start).valueOf() - new Date(ov2.start).valueOf();
}

/**
 * Returns the overwrites which are currently active, sorted by their start.
 */
export function activeOverwrites<T extends Overwrite>(overwrites: T[]): T[] {
    const now = Date.now();
    return overwrites
        .filter(
            (item: T) =>
                now >= new Date(item.start).valueOf() &&
                now <= new Date(item.end).valueOf()
        )
        .sort(byStart);
}

/**
 * Returns the overwrites which start in the future, sorted by their start.
 */
export function upcomingOverwrites<T extends Overwrite>(overwrites: T[]): T[] {
    const now = Date.now();
    return overwrites
        .filter((item: T) => now <= new Date(item.start).valueOf())
        .sort(byStart);
}

function overwrittenValue(
    base: number,
    start: string,
    overwrites: Overwrite[],
    type: Overwrite["type"]
): number {
    let current: number = base;
    let currentStart: number = new Date(start).valueOf();
    activeOverwrites(overwrites).forEach((item: Overwrite) => {
        const itemStart = new Date(item.start).valueOf();
        if (item.type === type && currentStart <= itemStart) {
            current = Number(item.value);
            currentStart = itemStart;
        }
    });
    return current;
}

/**
 * Returns the value of the given resource or limit value, taking the most
 * recently started active SET_VALUE overwrite into account.
 */
export function effectiveValue(item: {
    value: number;
    start: string;
    overwrites: Overwrite[];
}): number {
    return overwrittenValue(
        item.value,
        item.start,
        item.overwrites,
        "SET_VALUE"
    );
}

/**
 * Returns the priority of the given resource value, taking the most recently
 * started active SET_PRIORITY overwrite into account.
 */
export function effectivePriority(resourceValue: ResourceValue): number {
    return overwrittenValue(
        resourceValue.priority,
        resourceValue.start,
        resourceValue.overwrites,
        "SET_PRIORITY"
    );
}

import Resource from "../interfaces/Resource.ts";

export default function clampResourceValue(
    value: number,
    resource: Resource | null | undefined
): number {
    if (resource === null || resource === undefined) {
        return value;
    }

    if (resource.minimum !== null && value < resource.minimum) {
        return resource.minimum;
    }

    if (resource.maximum !== null && value > resource.maximum) {
        return resource.maximum;
    }

    return value;
}

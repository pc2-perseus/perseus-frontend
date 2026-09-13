import Resource from "../../../interfaces/Resource.ts";

export function resourceBoundsErrors(resource: Resource | null): {
    minMaxError: string | null;
    defaultValueError: string | null;
} {
    if (resource === null) {
        return {
            minMaxError: null,
            defaultValueError: null,
        };
    }

    const { minimum, maximum, default_value } = resource;

    const minMaxError =
        minimum !== null && maximum !== null && minimum > maximum
            ? "Minimum cannot be greater than maximum"
            : null;

    const defaultValueError =
        default_value !== null && minimum !== null && default_value < minimum
            ? "Default value cannot be less than minimum"
            : default_value !== null &&
                maximum !== null &&
                default_value > maximum
              ? "Default value cannot be greater than maximum"
              : null;

    return {
        minMaxError,
        defaultValueError,
    };
}

export function flattenResourceTree(
    allResources: Resource[],
    resources: Resource[],
    depth: number
): { resource: Resource; depth: number }[] {
    return resources.flatMap((resource) => [
        {
            resource,
            depth,
        },
        ...flattenResourceTree(
            allResources,
            allResources.filter((r) => r.parent_oid === resource._id),
            depth + 1
        ),
    ]);
}

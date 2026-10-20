export default function displayUnit(
    entity: { display_unit: string | null } | undefined
): string {
    return entity?.display_unit === null || entity?.display_unit === undefined
        ? ""
        : entity.display_unit;
}

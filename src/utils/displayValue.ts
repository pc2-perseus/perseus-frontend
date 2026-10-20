export default function displayValue(
    value: number,
    entity: { display_unit_factor: number } | undefined
): number {
    return (
        Math.round(
            (value /
                (entity?.display_unit_factor !== undefined
                    ? entity.display_unit_factor
                    : 1)) *
                1000
        ) / 1000
    );
}

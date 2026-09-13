import { type WidgetConfig } from "../../components/Widget";

export type SeedOptions = {
    // How many columns per row to fill (default 2)
    columns?: number;
    // Show widgets by default (default true)
    showByDefault?: boolean;
};

export function computeDefaultLayout(
    widgetIds: string[],
    opts: SeedOptions = {}
): WidgetConfig[] {
    const columns = Math.max(1, opts.columns ?? 2);
    const show = opts.showByDefault ?? true;

    return widgetIds.map((id, index) => {
        const row = Math.floor(index / columns);
        const column = index % columns;
        return {
            id,
            width: 12, // keep 12; Grid width is driven by calculateColumnWidth
            show,
            position: { row, column, level: 0 },
            data: null,
        } as WidgetConfig;
    });
}

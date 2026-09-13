import * as React from "react";

import type { AddableWidget } from "../components/AddWidgetDialog";
import { type WidgetConfig, type WidgetContent } from "../components/Widget";
import { periodicHook } from "../shared/func/periodicHook";
import { computeDefaultLayout } from "../shared/func/seedDefaultLayout";
import type { DefaultWidgetPosition } from "../types/types";

type UseDashboardLayoutArgs = {
    storageKey: string;
    onConfigChange?: (configs: WidgetConfig[]) => void;
    defaultLayout?: DefaultWidgetPosition[];
    contents: WidgetContent[];
    initialLoadDataSnacks: boolean;
    edit: boolean;
};

type UseDashboardLayoutResult = {
    configState: WidgetConfig[];
    setConfigState: React.Dispatch<React.SetStateAction<WidgetConfig[]>>;
    configGrid: WidgetConfig[][][];
    initialLoadDataSnackConfig: boolean;
    updateConfig: (state?: WidgetConfig[]) => void;
    getConfigIndex: (id: string | null) => number;
    resetToDefault: () => void;
    setLayout: (next: WidgetConfig[] | DefaultWidgetPosition[]) => void;
    getLayout: () => WidgetConfig[];
    availableToAdd: AddableWidget[];
    allWidgets: AddableWidget[];
    addedIds: string[];
};

function mapDefaultLayoutToConfigs(
    layout: DefaultWidgetPosition[],
    childIds: string[]
): WidgetConfig[] {
    return layout
        .filter((item) => childIds.includes(item.widgetId))
        .map<WidgetConfig>((item) => ({
            id: item.widgetId,
            width: item.width ?? 12,
            show: item.show ?? true,
            position: {
                row: item.row,
                column: item.column,
                level: item.level,
            },
            data: null,
        }));
}

function buildInitialLayout(
    childIds: string[],
    defaultLayout?: DefaultWidgetPosition[]
): WidgetConfig[] {
    if (defaultLayout?.length) {
        const fromProps = mapDefaultLayoutToConfigs(defaultLayout, childIds);
        const covered = new Set(fromProps.map((item) => item.id));
        const missingIds = childIds.filter((id) => !covered.has(id));
        const computed = computeDefaultLayout(missingIds, {
            columns: 2,
            showByDefault: true,
        });
        return [...fromProps, ...computed];
    }

    return computeDefaultLayout(childIds, {
        columns: 2,
        showByDefault: true,
    });
}

function reconcileStoredConfig(
    stored: WidgetConfig[],
    childIds: string[],
    defaultLayout?: DefaultWidgetPosition[]
): { configs: WidgetConfig[]; changed: boolean } {
    const validIds = new Set(childIds);
    const validStored = stored.filter((item) => validIds.has(item.id));

    // If nothing in storage matches current widgets, rebuild from defaults.
    if (childIds.length > 0 && validStored.length === 0) {
        return {
            configs: buildInitialLayout(childIds, defaultLayout),
            changed: true,
        };
    }

    // If matching widgets exist but all are hidden, prefer a fresh default layout.
    const hasVisibleValidWidget = validStored.some((item) => item.show);
    if (
        childIds.length > 0 &&
        validStored.length > 0 &&
        !hasVisibleValidWidget
    ) {
        return {
            configs: buildInitialLayout(childIds, defaultLayout),
            changed: true,
        };
    }

    return {
        configs: stored,
        changed: false,
    };
}

export default function useDashboardLayout({
    storageKey,
    onConfigChange,
    defaultLayout,
    contents,
    initialLoadDataSnacks,
    edit,
}: UseDashboardLayoutArgs): UseDashboardLayoutResult {
    const [configState, setConfigState] = React.useState<WidgetConfig[]>([]);
    const [initialLoadDataSnackConfig, setInitialLoadDataSnackConfig] =
        React.useState(false);

    const loadStoredConfig = React.useCallback((): WidgetConfig[] | null => {
        try {
            const raw = window.localStorage.getItem(storageKey);
            if (!raw) return null;
            const parsed = JSON.parse(raw) as WidgetConfig[];
            if (!Array.isArray(parsed)) return null;
            return parsed;
        } catch {
            return null;
        }
    }, [storageKey]);

    const saveStoredConfig = React.useCallback(
        (configs: WidgetConfig[]): void => {
            try {
                window.localStorage.setItem(
                    storageKey,
                    JSON.stringify(configs)
                );
            } catch {
                /* ignore quota errors */
            }
            onConfigChange?.(configs);
        },
        [storageKey, onConfigChange]
    );

    const getConfigIndex = React.useCallback(
        (id: string | null): number => {
            if (!id) return -1;
            for (let i = 0; i < configState.length; i++) {
                if (configState[i].id === id) return i;
            }
            return -1;
        },
        [configState]
    );

    const configGrid = React.useMemo(() => {
        const grid: WidgetConfig[][][] = [];
        configState.forEach((config) => {
            if (!config.show) return;
            const r = config.position.row;
            const c = config.position.column;
            if (!grid[r]) grid[r] = [];
            if (!grid[r][c]) grid[r][c] = [];
            grid[r][c].push(config);
        });
        return grid;
    }, [configState]);

    const updateConfig = React.useCallback(
        (state?: WidgetConfig[]): void => {
            const source = state ?? configState;
            const copy: WidgetConfig[] = JSON.parse(JSON.stringify(source));
            const show = copy.filter((c) => c.show);
            const hide = copy.filter((c) => !c.show);

            const rowSet = new Set<number>();
            show.forEach((c) => rowSet.add(c.position.row));
            const rowArray = Array.from(rowSet).sort((a, b) => a - b);

            const columnSets: Array<Set<number>> = [];
            show.forEach((c, i) => {
                const rowIdx = rowArray.indexOf(c.position.row);
                show[i].position.row = rowIdx;
                if (!columnSets[rowIdx]) columnSets[rowIdx] = new Set<number>();
                columnSets[rowIdx].add(c.position.column);
            });

            const columnsArray: number[][] = [];
            const levelSets: Array<Array<Set<number>>> = [];
            columnSets.forEach((set, idx) => {
                columnsArray[idx] = Array.from(set).sort((a, b) => a - b);
            });

            show.forEach((c, i) => {
                const row = c.position.row;
                const colIdx = columnsArray[row].indexOf(c.position.column);
                show[i].position.column = colIdx;
                if (!levelSets[row]) levelSets[row] = [];
                if (!levelSets[row][colIdx])
                    levelSets[row][colIdx] = new Set<number>();
                levelSets[row][colIdx].add(c.position.level);
            });

            const levelsArray: number[][][] = [];
            levelSets.forEach((row, r) => {
                levelsArray[r] = [];
                row.forEach((set, c) => {
                    levelsArray[r][c] = Array.from(set).sort((a, b) => a - b);
                });
            });

            show.forEach((c, i) => {
                const { row, column, level } = c.position;
                show[i].position.level =
                    levelsArray[row][column].indexOf(level);
            });

            hide.forEach((_, i) => {
                hide[i].position = { row: -1, column: -1, level: -1 };
            });

            const merged = [...show, ...hide];
            setConfigState(merged);
            saveStoredConfig(merged);
        },
        [configState, saveStoredConfig]
    );

    React.useEffect(() => {
        if (
            !contents.length ||
            !initialLoadDataSnacks ||
            !initialLoadDataSnackConfig
        )
            return;

        setConfigState((prev) => {
            if (!prev.length) return prev;
            const existing = new Set(prev.map((item) => item.id));
            const toAdd: WidgetConfig[] = contents
                .filter((content) => !existing.has(content.id))
                .map((content) => ({
                    id: content.id,
                    width: 12,
                    show: false,
                    position: { row: -1, column: -1, level: -1 },
                    data: null,
                }));

            if (toAdd.length === 0) return prev;

            const merged = [...prev, ...toAdd];
            try {
                window.localStorage.setItem(storageKey, JSON.stringify(merged));
            } catch {}
            onConfigChange?.(merged);
            return merged;
        });
    }, [
        contents,
        initialLoadDataSnacks,
        initialLoadDataSnackConfig,
        storageKey,
        onConfigChange,
    ]);

    React.useEffect(() => {
        if (!contents.length) return;
        const valid = new Set(contents.map((content) => content.id));

        setConfigState((prev) => {
            let changed = false;
            const next = prev.map((cfg) => {
                if (valid.has(cfg.id)) return cfg;
                if (!cfg.show && cfg.position.row === -1) return cfg;
                changed = true;
                return {
                    ...cfg,
                    show: false,
                    position: { row: -1, column: -1, level: -1 },
                };
            });

            if (changed) {
                try {
                    localStorage.setItem(storageKey, JSON.stringify(next));
                } catch {}
                onConfigChange?.(next);
            }

            return next;
        });
    }, [contents, storageKey, onConfigChange]);

    React.useEffect(() => {
        if (!initialLoadDataSnacks) return;

        const stored = loadStoredConfig();
        if (stored && stored.length) {
            const childIds = contents.map((content) => content.id);
            const reconciled = reconcileStoredConfig(
                stored,
                childIds,
                defaultLayout
            );
            setConfigState(reconciled.configs);
            if (reconciled.changed) {
                saveStoredConfig(reconciled.configs);
            }
            setInitialLoadDataSnackConfig(true);
            return;
        }

        const childIds = contents.map((content) => content.id);
        const initial = buildInitialLayout(childIds, defaultLayout);
        setConfigState(initial);
        saveStoredConfig(initial);
        setInitialLoadDataSnackConfig(true);
    }, [
        initialLoadDataSnacks,
        contents,
        defaultLayout,
        loadStoredConfig,
        saveStoredConfig,
    ]);

    React.useEffect(() => {
        if (edit) return;
        const stored = loadStoredConfig();
        if (stored && stored.length) {
            const childIds = contents.map((content) => content.id);
            const reconciled = reconcileStoredConfig(
                stored,
                childIds,
                defaultLayout
            );
            setConfigState(reconciled.configs);
            if (reconciled.changed) {
                saveStoredConfig(reconciled.configs);
            }
        }
    }, [edit, loadStoredConfig, contents, defaultLayout, saveStoredConfig]);

    periodicHook(() => {
        if (edit) return;
        const stored = loadStoredConfig();
        if (stored && stored.length) {
            const childIds = contents.map((content) => content.id);
            const reconciled = reconcileStoredConfig(
                stored,
                childIds,
                defaultLayout
            );
            setConfigState(reconciled.configs);
            if (reconciled.changed) {
                saveStoredConfig(reconciled.configs);
            }
        }
    }, 300000);

    const computeFreshDefault = React.useCallback((): WidgetConfig[] => {
        const childIds = contents.map((content) => content.id);
        return buildInitialLayout(childIds, defaultLayout);
    }, [contents, defaultLayout]);

    const resetToDefault = React.useCallback(() => {
        try {
            window.localStorage.removeItem(storageKey);
        } catch {}
        const initial = computeFreshDefault();
        setConfigState(initial);
        saveStoredConfig(initial);
    }, [storageKey, computeFreshDefault, saveStoredConfig]);

    const setLayout = React.useCallback(
        (next: WidgetConfig[] | DefaultWidgetPosition[]) => {
            let normalized: WidgetConfig[];

            if (
                Array.isArray(next) &&
                next.length > 0 &&
                "position" in (next[0] as any)
            ) {
                normalized = next as WidgetConfig[];
            } else {
                const childIds = contents.map((content) => content.id);
                normalized = mapDefaultLayoutToConfigs(
                    (next as DefaultWidgetPosition[]).filter((item) =>
                        childIds.includes(item.widgetId)
                    ),
                    childIds
                );
            }

            setConfigState(normalized);
            saveStoredConfig(normalized);
        },
        [contents, saveStoredConfig]
    );

    const getLayout = React.useCallback(() => configState, [configState]);

    const availableToAdd = React.useMemo(
        () =>
            contents
                .filter((content) => {
                    const idx = getConfigIndex(content.id);
                    return idx < 0 || !configState[idx].show;
                })
                .map((content) => ({
                    id: content.id,
                    name: content.name,
                    description: content.description,
                    category: (content as any).category ?? "General",
                })),
        [contents, configState, getConfigIndex]
    );

    const allWidgets = React.useMemo(
        () =>
            contents.map((content) => ({
                id: content.id,
                name: content.name,
                description: content.description,
                category: (content as any).category ?? "General",
            })),
        [contents]
    );

    const addedIds = React.useMemo(
        () => configState.filter((cfg) => cfg.show).map((cfg) => cfg.id),
        [configState]
    );

    return {
        configState,
        setConfigState,
        configGrid,
        initialLoadDataSnackConfig,
        updateConfig,
        getConfigIndex,
        resetToDefault,
        setLayout,
        getLayout,
        availableToAdd,
        allWidgets,
        addedIds,
    };
}

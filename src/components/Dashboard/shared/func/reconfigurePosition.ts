// src/shared/func/reconfigurePosition.ts
import { PositionType } from "../../types/types";
import type { WidgetConfig } from "../../components/Widget";

export type ReconfigureDeps = {
    // Current dragged item (if any)
    dragConfig: WidgetConfig | null;
    // Clear/set the dragged item
    setDragConfig: (c: WidgetConfig | null) => void;

    // Current dashboard config state (mutable array)
    configState: WidgetConfig[];

    // Helper to find index by id from current state
    getConfigIndex: (id: string | null) => number;

    // Existing function that normalizes rows/cols/levels + persists to storage
    updateConfig: () => void;
};

/**
 * Reconfigures the position of a widget based on the given parameters and
 * calculates a new position when a data snack is dropped.
 * (Produces non-integer row/column/level temporarily; `updateConfig` reindexes.)
 */
export default function reconfigurePosition(
    type: PositionType,
    end: boolean,
    refConfig: WidgetConfig,
    movingConfig: WidgetConfig | null = null,
    deps: ReconfigureDeps
): void {
    const {
        dragConfig,
        setDragConfig,
        configState,
        getConfigIndex,
        updateConfig,
    } = deps;

    // If no explicit movingConfig provided, use the one from drag state and clear it.
    let moving = movingConfig ?? dragConfig;
    if (!moving) return;
    if (!movingConfig) setDragConfig(null);

    const idx = getConfigIndex(moving.id);
    if (idx < 0) return; // safety

    const setPos = (row: number, column: number, level: number) => {
        configState[idx].position = { row, column, level };
    };
    const setWidth = (w: number) => {
        (configState[idx] as any).width = w as any;
    };
    const showTrue = () => {
        configState[idx].show = true;
    };

    if (type === PositionType.SWITCH) {
        if (end) {
            // Find the next level greater than ref level in same row/col
            let nextLevel: number | null = null;
            for (const cfg of configState) {
                if (
                    cfg.position.row === refConfig.position.row &&
                    cfg.position.column === refConfig.position.column &&
                    cfg.position.level > refConfig.position.level &&
                    (nextLevel === null || nextLevel > cfg.position.level)
                ) {
                    nextLevel = cfg.position.level;
                }
            }
            if (nextLevel === null) nextLevel = refConfig.position.level + 1;

            setPos(
                refConfig.position.row,
                refConfig.position.column,
                (refConfig.position.level + nextLevel) / 2
            );
            setWidth(refConfig.width);
            showTrue();
            updateConfig();
        } else {
            // Place just before ref level
            setPos(
                refConfig.position.row,
                refConfig.position.column,
                refConfig.position.level - 1
            );
            setWidth(refConfig.width);
            showTrue();
            updateConfig();
        }
        return;
    }

    if (type === PositionType.NEW_ROW) {
        if (end) {
            // Place between ref row and the next row after it (or directly after if none)
            let nextConfigRow: number | null = null;
            for (const cfg of configState) {
                if (
                    cfg.position.row > refConfig.position.row &&
                    (nextConfigRow === null || nextConfigRow > cfg.position.row)
                ) {
                    nextConfigRow = cfg.position.row;
                }
            }
            const newRow =
                nextConfigRow === null
                    ? refConfig.position.row + 1
                    : (Number(refConfig.position.row) + Number(nextConfigRow)) /
                      2;

            setPos(newRow, 0, 0);
            setWidth(12);
            showTrue();
            updateConfig();
        } else {
            // Place just before the ref row
            setPos(refConfig.position.row - 1, 0, 0);
            setWidth(12);
            showTrue();
            updateConfig();
        }
        return;
    }

    if (type === PositionType.NEW_COLUMN) {
        if (end) {
            // Place between ref column and the next column after it in same row
            let nextConfigColumn: number | null = null;
            for (const cfg of configState) {
                if (
                    cfg.position.row === refConfig.position.row &&
                    cfg.position.column > refConfig.position.column &&
                    (nextConfigColumn === null ||
                        nextConfigColumn > cfg.position.column)
                ) {
                    nextConfigColumn = cfg.position.column;
                }
            }
            const newCol =
                nextConfigColumn === null
                    ? refConfig.position.column + 1
                    : (Number(refConfig.position.column) +
                          Number(nextConfigColumn)) /
                      2;

            setPos(refConfig.position.row, newCol, 0);
            showTrue();
            updateConfig();
        } else {
            // Place just before ref column in same row
            setPos(refConfig.position.row, refConfig.position.column - 1, 0);
            showTrue();
            updateConfig();
        }
        return;
    }
}

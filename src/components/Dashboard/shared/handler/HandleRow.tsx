import React, { type DragEvent, type JSX } from "react";
import { Box, Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

import { type WidgetConfig } from "../../components/Widget";
import customClasses from "../../css/custom.module.css";
import { PositionType } from "../../types/types";

// TUNE HERE: minimum card width and max columns per breakpoint
const MIN_CARD_WIDTH_PX = 260;
// const MAX_COLS = {
//   xs: 1,
//   sm: 2,
//   md: 3,
//   lg: 5, // e.g., allow 5 columns on large
//   xl: 6, // and 6 on extra large; bump as you like
// } as const;

// Visibility flags per breakpoint for the "new column" add buttons
type ColVisibility = {
    xs: boolean;
    sm: boolean;
    md: boolean;
    lg: boolean;
    xl: boolean;
};

// Decide if a new column button should be visible.
// We no longer cap at 4; show whenever editing (plus the existing "moveItem" relaxation).
function canCreateNewColumn(
    rowIndex: number,
    configState: WidgetConfig[],
    dragConfig: WidgetConfig | null
): ColVisibility {
    // Count how many items in this row share the same column as the dragged item
    let itemCount = 0;
    if (dragConfig) {
        for (const config of configState) {
            if (
                config.position.row === rowIndex &&
                config.position.column === dragConfig.position.column
            ) {
                itemCount++;
            }
        }
    }
    const moveItem =
        !!dragConfig && dragConfig.position.row === rowIndex && itemCount === 1;

    // Show on md+ when editing or moving; hide on xs/sm unless it's the first cell
    // You can relax this further if you want buttons on mobile, too.
    return {
        xs: false,
        sm: false,
        md: true || moveItem,
        lg: true || moveItem,
        xl: true || moveItem,
    };
}

// Arguments required by handleRow (no hidden dependencies)
export type HandleRowArgs = {
    row: WidgetConfig[][];
    rowIndex: number;

    // state
    edit: boolean;
    dragConfig: WidgetConfig | null;
    configState: WidgetConfig[];

    // actions
    openDataSnackSelector: (ref: {
        position: PositionType;
        end: boolean;
        config: WidgetConfig;
    }) => void;

    reconfigurePosition: (
        type: PositionType,
        end: boolean,
        refConfig: WidgetConfig
    ) => void;

    //  Provide the renderer for a column (handleColumn binding).
    renderColumn: (
        column: WidgetConfig[],
        rowIndex: number,
        columnIndex: number
    ) => JSX.Element[];
};

// Render a row of the config grid
export function handleRow({
    row,
    rowIndex,
    edit,
    dragConfig,
    configState,
    openDataSnackSelector,
    reconfigurePosition,
    renderColumn,
}: HandleRowArgs): JSX.Element[] {
    return row.map((column: WidgetConfig[], columnIndex: number) => {
        // Sort elements in column by level (top to bottom)
        column.sort(
            (a: WidgetConfig, b: WidgetConfig) =>
                a.position.level - b.position.level
        );

        const show = canCreateNewColumn(rowIndex, configState, dragConfig);

        const newDataSnackColDisplay = {
            xs:
                edit && show.xs && (dragConfig === null || dragConfig.show)
                    ? "block"
                    : "none",
            sm:
                edit && show.sm && (dragConfig === null || dragConfig.show)
                    ? "block"
                    : "none",
            md:
                edit && show.md && (dragConfig === null || dragConfig.show)
                    ? "block"
                    : "none",
            lg:
                edit && show.lg && (dragConfig === null || dragConfig.show)
                    ? "block"
                    : "none",
            xl:
                edit && show.xl && (dragConfig === null || dragConfig.show)
                    ? "block"
                    : "none",
        } as const;

        // Compute max width caps per breakpoint to enforce "max columns"
        // const maxWidth = {
        //   xs: `${100 / MAX_COLS.xs}%`,
        //   sm: `${100 / MAX_COLS.sm}%`,
        //   md: `${100 / MAX_COLS.md}%`,
        //   lg: `${100 / MAX_COLS.lg}%`,
        //   xl: `${100 / MAX_COLS.xl}%`,
        // } as const;

        return (
            <React.Fragment key={columnIndex}>
                {/* Add button BEFORE the first column in the row */}
                {columnIndex === 0 ? (
                    <Box
                        className={customClasses.addDataSnackButtonCol}
                        sx={{ display: newDataSnackColDisplay }}
                    >
                        <Button
                            variant="text"
                            onClick={() =>
                                openDataSnackSelector({
                                    position: PositionType.NEW_COLUMN,
                                    end: false,
                                    config: column[0],
                                })
                            }
                            className="drop-indicator drop-indicator-button"
                            data-type={PositionType.NEW_COLUMN}
                            data-config={JSON.stringify(column[0])}
                            onDragEnter={(
                                event: DragEvent<HTMLButtonElement>
                            ) => {
                                event.currentTarget.style.background =
                                    "#bbdefb";
                            }}
                            onDragLeave={(
                                event: DragEvent<HTMLButtonElement>
                            ) => {
                                event.currentTarget.style.background = "none";
                            }}
                            onDrop={(event: DragEvent<HTMLButtonElement>) => {
                                event.currentTarget.style.background = "none";
                                reconfigurePosition(
                                    PositionType.NEW_COLUMN,
                                    false,
                                    column[0]
                                );
                            }}
                        >
                            <AddIcon />
                        </Button>
                    </Box>
                ) : (
                    <span style={{ display: "none" }} />
                )}

                {/* Column wrapper — auto-fit Flex item */}
                <Box
                    className="dashboard-flex-col"
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        boxSizing: "border-box",
                        flex: `1 1 ${MIN_CARD_WIDTH_PX}px`,
                        minWidth: `${MIN_CARD_WIDTH_PX}px`,
                    }}
                >
                    {renderColumn(column, rowIndex, columnIndex)}
                </Box>

                {/* Add button AFTER this column */}
                <Box
                    className={customClasses.addDataSnackButtonCol}
                    sx={{ display: newDataSnackColDisplay }}
                >
                    <Button
                        variant="text"
                        onClick={() =>
                            openDataSnackSelector({
                                position: PositionType.NEW_COLUMN,
                                end: true,
                                config: column[0],
                            })
                        }
                        className="drop-indicator drop-indicator-button"
                        data-type={PositionType.NEW_COLUMN}
                        data-config={JSON.stringify(column[0])}
                        onDragEnter={(event: DragEvent<HTMLButtonElement>) => {
                            event.currentTarget.style.background = "#bbdefb";
                        }}
                        onDragLeave={(event: DragEvent<HTMLButtonElement>) => {
                            event.currentTarget.style.background = "none";
                        }}
                        onDrop={(event: DragEvent<HTMLButtonElement>) => {
                            event.currentTarget.style.background = "none";
                            reconfigurePosition(
                                PositionType.NEW_COLUMN,
                                true,
                                column[0]
                            );
                        }}
                    >
                        <AddIcon />
                    </Button>
                </Box>
            </React.Fragment>
        );
    });
}

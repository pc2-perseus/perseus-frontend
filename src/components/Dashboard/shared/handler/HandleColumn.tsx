import React, { type DragEvent, type JSX } from "react";
import { Badge, Box, Button, ButtonGroup } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import ClearIcon from "@mui/icons-material/Clear";

// Custom imports
import Widget, {
    type WidgetConfig,
    type WidgetContent,
} from "../../components/Widget";
import customClasses from "../../css/custom.module.css";
import { PositionType } from "../../types/types";

export type HandleColumnArgs = {
    column: WidgetConfig[];
    rowIndex: number;
    columnIndex: number;

    // state / data
    edit: boolean;
    contents: WidgetContent[];
    configState: WidgetConfig[]; // used to count visible items

    // helpers
    isSmallScreen: () => boolean;

    // event handlers (already bound in Dashboard)
    handleDragStart: (e: React.DragEvent<HTMLDivElement>) => void;
    handleDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
    handleTouchStart: (e: React.TouchEvent<HTMLDivElement>) => void;
    handleTouchEnd: (e: React.TouchEvent<HTMLDivElement>) => void;
    handleTouchMove: (e: React.TouchEvent<HTMLDivElement>) => void;

    // actions
    openDataSnackSelector: (ref: {
        position: PositionType;
        end: boolean;
        config: WidgetConfig;
    }) => void;

    reconfigurePosition: (
        type: PositionType,
        end: boolean,
        refConfig: WidgetConfig,
        movingConfig?: WidgetConfig
    ) => void;

    removeDataSnack: (config: WidgetConfig) => void;

    // needed for arrow navigation logic
    configGrid: WidgetConfig[][][];
};

// Render a column of the config grid
export function handleColumn({
    column,
    rowIndex,
    columnIndex,
    edit,
    contents,
    configState,
    isSmallScreen,
    handleDragStart,
    handleDragEnd,
    handleTouchStart,
    handleTouchEnd,
    handleTouchMove,
    openDataSnackSelector,
    reconfigurePosition,
    removeDataSnack,
    configGrid,
}: HandleColumnArgs): JSX.Element[] {
    const visibleDataSnacks = configState.reduce(
        (acc, cfg) => acc + (cfg.show ? 1 : 0),
        0
    );

    return column.map((config: WidgetConfig, index: number) => {
        const content: WidgetContent | null =
            contents.find((item) => item.id === config.id) ?? null;
        if (content === null) return <React.Fragment key={config.id} />;

        return (
            <Box
                key={config.id}
                sx={{
                    mb: column.length - 1 > index ? 2 : 0,
                    display: "flex",
                    flexDirection: "column",
                    flexGrow: 1,
                    minWidth: 0,
                }}
            >
                {/* Add-button above first item in this column */}
                {index === 0 ? (
                    <Box
                        className={customClasses.addDataSnackButtonRow}
                        sx={{
                            display: {
                                xs:
                                    rowIndex === 0 && columnIndex === 0 && edit
                                        ? "block"
                                        : "none",
                                md: edit ? "block" : "none",
                            },
                            mb: 2,
                        }}
                    >
                        <Button
                            variant="outlined"
                            sx={{ width: "100%", height: "100%" }}
                            onClick={() => {
                                openDataSnackSelector({
                                    position: PositionType.SWITCH,
                                    end: false,
                                    config: config,
                                });
                            }}
                            data-end={false}
                            className="drop-indicator drop-indicator-button"
                            data-type={PositionType.SWITCH}
                            data-config={JSON.stringify(config)}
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
                                    PositionType.SWITCH,
                                    false,
                                    config
                                );
                            }}
                        >
                            <AddIcon />
                        </Button>
                    </Box>
                ) : null}

                {/* Mobile arrow controls */}
                <Box
                    sx={{
                        width: "100%",
                        display: { xs: edit ? "block" : "none", md: "none" },
                    }}
                >
                    <ButtonGroup variant="contained" sx={{ width: "100%" }}>
                        {/* Move up */}
                        <Button
                            sx={{
                                width: "49.95%",
                                borderBottom: "none",
                                borderBottomLeftRadius: 0,
                                mb: "-5px",
                            }}
                            onClick={() => {
                                if (index === 0) {
                                    if (columnIndex === 0) {
                                        if (rowIndex === 0) {
                                            // already at top
                                        } else {
                                            const upRow =
                                                configGrid[rowIndex - 1];
                                            const upCol =
                                                upRow[upRow.length - 1];
                                            const ref = upCol[upCol.length - 1];
                                            reconfigurePosition(
                                                PositionType.SWITCH,
                                                false,
                                                ref,
                                                config
                                            );
                                        }
                                    } else {
                                        const leftCol =
                                            configGrid[rowIndex][
                                                columnIndex - 1
                                            ];
                                        const ref = leftCol[leftCol.length - 1];
                                        reconfigurePosition(
                                            PositionType.SWITCH,
                                            false,
                                            ref,
                                            config
                                        );
                                    }
                                } else {
                                    reconfigurePosition(
                                        PositionType.SWITCH,
                                        false,
                                        column[index - 1],
                                        config
                                    );
                                }
                            }}
                        >
                            <ArrowBackIosNewIcon sx={{ rotate: "90deg" }} />
                        </Button>

                        {/* Move down */}
                        <Button
                            sx={{
                                width: "49.95%",
                                borderBottom: "none",
                                borderBottomLeftRadius: 0,
                                mb: "-5px",
                            }}
                            onClick={() => {
                                if (column.length - 1 === index) {
                                    if (
                                        configGrid[rowIndex].length - 1 ===
                                        columnIndex
                                    ) {
                                        if (
                                            configGrid.length - 1 ===
                                            rowIndex
                                        ) {
                                            // already at bottom-most
                                        } else {
                                            reconfigurePosition(
                                                PositionType.SWITCH,
                                                true,
                                                configGrid[rowIndex + 1][0][0],
                                                config
                                            );
                                        }
                                    } else {
                                        reconfigurePosition(
                                            PositionType.SWITCH,
                                            true,
                                            configGrid[rowIndex][
                                                columnIndex + 1
                                            ][0],
                                            config
                                        );
                                    }
                                } else {
                                    reconfigurePosition(
                                        PositionType.SWITCH,
                                        true,
                                        column[index + 1],
                                        config
                                    );
                                }
                            }}
                        >
                            <ArrowBackIosNewIcon sx={{ rotate: "-90deg" }} />
                        </Button>
                    </ButtonGroup>
                </Box>

                {/* Widget card wrapper */}
                <Box sx={{ height: edit ? "auto" : "100%", width: "100%" }}>
                    <div
                        draggable={edit && !isSmallScreen()}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                        onTouchStart={handleTouchStart}
                        onTouchEnd={handleTouchEnd}
                        onTouchMove={handleTouchMove}
                        data-id={config.id}
                        style={{
                            cursor: edit ? "move" : "inherit",
                            position: "relative",
                            zIndex: 20,
                            touchAction:
                                edit && !isSmallScreen() ? "none" : "auto",
                            height: "100%",
                        }}
                        className={
                            edit && !isSmallScreen()
                                ? customClasses.onlyDrag
                                : edit && isSmallScreen()
                                  ? customClasses.onlyScroll
                                  : ""
                        }
                    >
                        <Badge
                            color="error"
                            badgeContent={
                                <ClearIcon
                                    sx={{
                                        fontSize: "1.5em",
                                        cursor: "pointer",
                                    }}
                                />
                            }
                            invisible={!edit || visibleDataSnacks === 1}
                            sx={{ width: "100%", height: "100%" }}
                            onClick={() => {
                                if (edit && visibleDataSnacks > 1) {
                                    removeDataSnack(config);
                                }
                            }}
                        >
                            <Widget content={content} config={config} />
                        </Badge>
                    </div>
                </Box>

                {/* Add-button below this item */}
                <Box
                    className={customClasses.addDataSnackButtonRow}
                    sx={{ display: edit ? "block" : "none" }}
                >
                    <Button
                        variant="outlined"
                        sx={{ width: "100%", height: "100%" }}
                        onClick={() => {
                            openDataSnackSelector({
                                position: PositionType.SWITCH,
                                end: true,
                                config: config,
                            });
                        }}
                        data-end={true}
                        className="drop-indicator drop-indicator-button"
                        data-type={PositionType.SWITCH}
                        data-config={JSON.stringify(config)}
                        onDragEnter={(event: DragEvent<HTMLButtonElement>) => {
                            event.currentTarget.style.background = "#bbdefb";
                        }}
                        onDragLeave={(event: DragEvent<HTMLButtonElement>) => {
                            event.currentTarget.style.background = "none";
                        }}
                        onDrop={(event: DragEvent<HTMLButtonElement>) => {
                            event.currentTarget.style.background = "none";
                            reconfigurePosition(
                                PositionType.SWITCH,
                                true,
                                config
                            );
                        }}
                    >
                        <AddIcon />
                    </Button>
                </Box>
            </Box>
        );
    });
}

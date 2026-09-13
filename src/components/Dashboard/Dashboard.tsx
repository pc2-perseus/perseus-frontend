import React, { type DragEvent, type JSX } from "react";

import { Alert, Box, Button, LinearProgress, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CssBaseline from "@mui/material/CssBaseline";
import {
    ThemeProvider,
    type Theme,
    type ThemeOptions,
} from "@mui/material/styles";

import AddWidgetDialog from "./components/AddWidgetDialog";
import DashboardHeader from "./components/DashboardHeader";
import { type WidgetConfig } from "./components/Widget";
import customClasses from "./css/custom.module.css";
import useDashboardCatalog from "./hooks/useDashboardCatalog";
import useDashboardLayout from "./hooks/useDashboardLayout";
import useDashboardTheme from "./hooks/useDashboardTheme";
import updateTouchDropElement from "./shared/func/UpdateTouchDropElement";
import reconfigurePosition from "./shared/func/reconfigurePosition";
import { handleColumn } from "./shared/handler/HandleColumn";
import handleDragEnd from "./shared/handler/HandleDragEnd";
import handleDragStart from "./shared/handler/HandleDragStart";
import { handleRow } from "./shared/handler/HandleRow";
import handleTouchEnd from "./shared/handler/HandleTouchEnd";
import handleTouchMove from "./shared/handler/HandleTouchMove";
import handleTouchStart from "./shared/handler/HandleTouchStart";
import { PositionType } from "./types/types";
import type { DefaultWidgetPosition } from "./types/types";

export type DashboardHandle = {
    resetToDefault: () => void;
    setLayout: (next: WidgetConfig[] | DefaultWidgetPosition[]) => void;
    getLayout: () => WidgetConfig[];
};

export type DashboardProps = {
    children: React.ReactNode;
    storageKey?: string;
    onConfigChange?: (configs: WidgetConfig[]) => void;
    mode?: "system" | "light" | "dark";
    theme?: Theme | ((mode: "light" | "dark") => Theme);
    themeOptions?: ThemeOptions;
    defaultLayout?: DefaultWidgetPosition[];
    editMode?: boolean;
    onEditModeChange?: (editing: boolean) => void;
    showOptionsButton?: boolean;
    optionsButtonLabel?: string;
};

type NewWidgetRef = {
    config: WidgetConfig;
    position: PositionType;
    end: boolean;
};

function initialLoadUI(
    initialLoadDataSnacks: boolean,
    initialLoadDataSnackConfig: boolean
): JSX.Element {
    return !initialLoadDataSnacks || !initialLoadDataSnackConfig ? (
        <Box sx={{ width: "100%" }}>
            <LinearProgress />
        </Box>
    ) : (
        <Alert severity="error">
            We are currently experiencing a problem retrieving your project
            data. Please try again later.
        </Alert>
    );
}

const Dashboard = React.forwardRef<DashboardHandle, DashboardProps>(
    (
        {
            children,
            storageKey = "dataSnackConfig",
            onConfigChange,
            mode = "system",
            theme: themeProp,
            themeOptions,
            defaultLayout,
            editMode,
            onEditModeChange,
            showOptionsButton = false,
            optionsButtonLabel = "Options",
        }: DashboardProps,
        ref
    ): JSX.Element => {
        const loginStatus = true;
        const [internalEdit, setInternalEdit] = React.useState(false);
        const isControlledEdit = typeof editMode === "boolean";
        const edit = isControlledEdit ? (editMode as boolean) : internalEdit;
        const [dragConfig, setDragConfig] = React.useState<WidgetConfig | null>(
            null
        );
        const [addWidgetOpen, setAddWidgetOpen] = React.useState(false);
        const [addWidgetRef, updateAddWidgetRef] =
            React.useState<NewWidgetRef | null>(null);
        const [optionsAnchorEl, setOptionsAnchorEl] =
            React.useState<null | HTMLElement>(null);
        const [touchDropElement, setTouchDropElement] =
            React.useState<HTMLElement | null>(null);
        const [touchPreviewPosition, setTouchPreviewPosition] =
            React.useState(0);

        const optionsMenuOpen = Boolean(optionsAnchorEl);
        const theme = useDashboardTheme({
            mode,
            theme: themeProp,
            themeOptions,
        });
        const { contents, initialLoadDataSnacks } =
            useDashboardCatalog(children);
        const {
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
        } = useDashboardLayout({
            storageKey,
            onConfigChange,
            defaultLayout,
            contents,
            initialLoadDataSnacks,
            edit,
        });

        const setEditMode = React.useCallback(
            (next: boolean): void => {
                if (!isControlledEdit) {
                    setInternalEdit(next);
                }
                onEditModeChange?.(next);
            },
            [isControlledEdit, onEditModeChange]
        );

        function isSmallScreen(): boolean {
            return typeof window !== "undefined" && window.innerWidth < 968;
        }

        React.useEffect(() => {
            const onScrollEnd = () => {
                if (!edit) return;
                const preview = document.getElementById("touch-item");
                if (preview) preview.style.top = `${touchPreviewPosition}px`;
            };
            window.addEventListener("scrollend", onScrollEnd);
            return () => window.removeEventListener("scrollend", onScrollEnd);
        }, [edit, touchPreviewPosition]);

        function removeDataSnack(config: WidgetConfig): void {
            if (!edit) return;
            const idx = getConfigIndex(config.id);
            if (idx >= 0) {
                const next = [...configState];
                next[idx] = { ...next[idx], show: false };
                setConfigState(next);
                updateConfig(next);
            }
        }

        function openDataSnackSelector(refConfig: NewWidgetRef): void {
            setAddWidgetOpen(true);
            updateAddWidgetRef(refConfig);
        }

        function closeDataSnackSelector(): void {
            setAddWidgetOpen(false);
            updateAddWidgetRef(null);
        }

        function addDataSnackToConfig(id: string): void {
            if (!addWidgetRef) return;

            let idx = getConfigIndex(id);

            if (idx < 0) {
                const newCfg: WidgetConfig = {
                    id,
                    width: 12,
                    show: false,
                    position: { row: -1, column: -1, level: -1 },
                    data: null,
                };
                setConfigState((prev) => {
                    const merged = [...prev, newCfg];
                    try {
                        window.localStorage.setItem(
                            storageKey,
                            JSON.stringify(merged)
                        );
                    } catch {}
                    onConfigChange?.(merged);
                    return merged;
                });
            }

            setTimeout(() => {
                const idxNow = getConfigIndex(id);
                const moving = idxNow >= 0 ? configState[idxNow] : null;
                boundReconfigure(
                    addWidgetRef.position,
                    addWidgetRef.end,
                    addWidgetRef.config,
                    moving ?? null
                );
                updateAddWidgetRef(null);
                closeDataSnackSelector();
            }, 0);
        }

        const boundUpdateConfig = React.useCallback(() => {
            updateConfig();
        }, [updateConfig]);

        const boundReconfigure = React.useCallback(
            (
                type: PositionType,
                end: boolean,
                refConfig: WidgetConfig,
                movingConfig?: WidgetConfig | null
            ) =>
                reconfigurePosition(
                    type,
                    end,
                    refConfig,
                    movingConfig ?? null,
                    {
                        dragConfig,
                        setDragConfig,
                        configState,
                        getConfigIndex,
                        updateConfig: boundUpdateConfig,
                    }
                ),
            [dragConfig, configState, getConfigIndex, boundUpdateConfig]
        );

        const boundUpdateTouchDrop = React.useCallback(
            (element: HTMLElement | null) =>
                updateTouchDropElement(element, {
                    touchDropElement,
                    setTouchDropElement,
                }),
            [touchDropElement]
        );

        const onDragStart = React.useCallback(
            (event: React.DragEvent<HTMLDivElement>) =>
                handleDragStart(event, {
                    setDragConfig,
                    configState,
                    getConfigIndex,
                }),
            [configState, getConfigIndex]
        );

        const onDragEnd = React.useCallback(
            (event: React.DragEvent<HTMLDivElement>) =>
                handleDragEnd(event, { setDragConfig }),
            []
        );

        const onTouchStart = React.useCallback(
            (event: React.TouchEvent<HTMLDivElement>) =>
                handleTouchStart(event, {
                    edit,
                    dragConfig,
                    setDragConfig,
                    configState,
                    getConfigIndex,
                    contents,
                    isSmallScreen,
                }),
            [edit, dragConfig, configState, getConfigIndex, contents]
        );

        const onTouchMove = React.useCallback(
            (event: React.TouchEvent<HTMLDivElement>) =>
                handleTouchMove(event, {
                    edit,
                    drawerWidth: 0,
                    setTouchPreviewPosition,
                    updateTouchDropElement: boundUpdateTouchDrop,
                }),
            [edit, boundUpdateTouchDrop]
        );

        const onTouchEnd = React.useCallback(
            (event: React.TouchEvent<HTMLDivElement>) =>
                handleTouchEnd(event, {
                    edit,
                    touchDropElement,
                    updateTouchDropElement: boundUpdateTouchDrop,
                    reconfigurePosition: boundReconfigure,
                    setDragConfig,
                }),
            [edit, touchDropElement, boundUpdateTouchDrop, boundReconfigure]
        );

        React.useImperativeHandle(ref, () => ({
            resetToDefault,
            setLayout,
            getLayout,
        }));

        return (
            <>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <AddWidgetDialog
                        open={addWidgetOpen}
                        onClose={closeDataSnackSelector}
                        widgets={availableToAdd}
                        allWidgets={allWidgets}
                        addedIds={addedIds}
                        onSelect={(id) => addDataSnackToConfig(id)}
                        showAdded
                    />

                    {loginStatus ? (
                        <div
                            onDragOver={(event: DragEvent) => {
                                event.preventDefault();
                            }}
                            id="dragArea"
                        >
                            <DashboardHeader
                                edit={edit}
                                showOptionsButton={showOptionsButton}
                                optionsButtonLabel={optionsButtonLabel}
                                optionsMenuOpen={optionsMenuOpen}
                                optionsAnchorEl={optionsAnchorEl}
                                onOpenOptions={(event) =>
                                    setOptionsAnchorEl(event.currentTarget)
                                }
                                onCloseOptions={() => setOptionsAnchorEl(null)}
                                onStartEdit={() => setEditMode(true)}
                                onReset={resetToDefault}
                                onFinishEdit={() => setEditMode(false)}
                            />

                            <Box>
                                {configGrid.length === 0
                                    ? initialLoadUI(
                                          initialLoadDataSnacks,
                                          initialLoadDataSnackConfig
                                      )
                                    : configGrid.map(
                                          (
                                              row: WidgetConfig[][],
                                              rowIndex: number
                                          ) => (
                                              <React.Fragment key={rowIndex}>
                                                  {rowIndex === 0 &&
                                                  row.length > 1 ? (
                                                      <Box
                                                          className={
                                                              customClasses.addDataSnackButtonRow
                                                          }
                                                          sx={{
                                                              display: {
                                                                  xs: "none",
                                                                  md: edit
                                                                      ? "block"
                                                                      : "none",
                                                              },
                                                              mb: 2,
                                                          }}
                                                      >
                                                          <Button
                                                              variant="outlined"
                                                              sx={{
                                                                  width: "100%",
                                                                  height: "100%",
                                                              }}
                                                              onClick={() => {
                                                                  openDataSnackSelector(
                                                                      {
                                                                          position:
                                                                              PositionType.NEW_ROW,
                                                                          end: false,
                                                                          config: row[0][0],
                                                                      }
                                                                  );
                                                              }}
                                                              data-end={false}
                                                              className="drop-indicator drop-indicator-button"
                                                              data-type={
                                                                  PositionType.NEW_ROW
                                                              }
                                                              data-config={JSON.stringify(
                                                                  row[0][0]
                                                              )}
                                                              onDragEnter={(
                                                                  event: React.DragEvent<HTMLButtonElement>
                                                              ) => {
                                                                  event.currentTarget.style.background =
                                                                      "#bbdefb";
                                                              }}
                                                              onDragLeave={(
                                                                  event: React.DragEvent<HTMLButtonElement>
                                                              ) => {
                                                                  event.currentTarget.style.background =
                                                                      "none";
                                                              }}
                                                              onDrop={(
                                                                  event: React.DragEvent<HTMLButtonElement>
                                                              ) => {
                                                                  event.currentTarget.style.background =
                                                                      "none";
                                                                  boundReconfigure(
                                                                      PositionType.NEW_ROW,
                                                                      false,
                                                                      row[0][0]
                                                                  );
                                                              }}
                                                          >
                                                              <AddIcon />
                                                          </Button>
                                                      </Box>
                                                  ) : null}

                                                  <Box
                                                      sx={{
                                                          display: "flex",
                                                          flexWrap: "wrap",
                                                          gap: 2,
                                                          mb: 3,
                                                          alignItems: "stretch",
                                                          width: "100%",
                                                          boxSizing:
                                                              "border-box",
                                                      }}
                                                  >
                                                      {handleRow({
                                                          row,
                                                          rowIndex,
                                                          edit,
                                                          dragConfig,
                                                          configState,
                                                          openDataSnackSelector,
                                                          reconfigurePosition:
                                                              boundReconfigure,
                                                          renderColumn: (
                                                              column: WidgetConfig[],
                                                              r: number,
                                                              c: number
                                                          ) =>
                                                              handleColumn({
                                                                  column,
                                                                  rowIndex: r,
                                                                  columnIndex:
                                                                      c,
                                                                  edit,
                                                                  contents,
                                                                  configState,
                                                                  isSmallScreen,
                                                                  handleDragStart:
                                                                      onDragStart,
                                                                  handleDragEnd:
                                                                      onDragEnd,
                                                                  handleTouchStart:
                                                                      onTouchStart,
                                                                  handleTouchEnd:
                                                                      onTouchEnd,
                                                                  handleTouchMove:
                                                                      onTouchMove,
                                                                  openDataSnackSelector,
                                                                  reconfigurePosition:
                                                                      boundReconfigure,
                                                                  removeDataSnack,
                                                                  configGrid,
                                                              }),
                                                      })}
                                                  </Box>

                                                  {row.length > 1 ? (
                                                      <Box
                                                          className={
                                                              customClasses.addDataSnackButtonRow
                                                          }
                                                          sx={{
                                                              display: {
                                                                  xs: "none",
                                                                  md: edit
                                                                      ? "block"
                                                                      : "none",
                                                              },
                                                              mb: 2,
                                                          }}
                                                      >
                                                          <Button
                                                              variant="outlined"
                                                              sx={{
                                                                  width: "100%",
                                                                  height: "100%",
                                                              }}
                                                              onClick={() => {
                                                                  openDataSnackSelector(
                                                                      {
                                                                          position:
                                                                              PositionType.NEW_ROW,
                                                                          end: true,
                                                                          config: row[0][0],
                                                                      }
                                                                  );
                                                              }}
                                                              data-end={true}
                                                              className="drop-indicator drop-indicator-button"
                                                              data-type={
                                                                  PositionType.NEW_ROW
                                                              }
                                                              data-config={JSON.stringify(
                                                                  row[0][0]
                                                              )}
                                                              onDragEnter={(
                                                                  event: React.DragEvent<HTMLButtonElement>
                                                              ) => {
                                                                  event.currentTarget.style.background =
                                                                      "#bbdefb";
                                                              }}
                                                              onDragLeave={(
                                                                  event: React.DragEvent<HTMLButtonElement>
                                                              ) => {
                                                                  event.currentTarget.style.background =
                                                                      "none";
                                                              }}
                                                              onDrop={(
                                                                  event: React.DragEvent<HTMLButtonElement>
                                                              ) => {
                                                                  event.currentTarget.style.background =
                                                                      "none";
                                                                  boundReconfigure(
                                                                      PositionType.NEW_ROW,
                                                                      true,
                                                                      row[0][0]
                                                                  );
                                                              }}
                                                          >
                                                              <AddIcon />
                                                          </Button>
                                                      </Box>
                                                  ) : null}
                                              </React.Fragment>
                                          )
                                      )}
                            </Box>
                        </div>
                    ) : (
                        <>
                            <Typography
                                variant="h4"
                                component="h1"
                                sx={{ my: 3 }}
                            >
                                Dashboard
                            </Typography>
                            {initialLoadDataSnacks &&
                            initialLoadDataSnackConfig ? (
                                <Typography sx={{ mt: 3 }}>
                                    Please{" "}
                                    <a
                                        href="/auth/login?next=dashboard"
                                        style={{
                                            textDecoration: "none",
                                            color: theme.palette.primary.main,
                                        }}
                                    >
                                        <Box
                                            component="span"
                                            sx={{ color: "primary.main" }}
                                        >
                                            log in
                                        </Box>
                                    </a>{" "}
                                    to see your dashboard
                                </Typography>
                            ) : null}
                        </>
                    )}
                </ThemeProvider>
            </>
        );
    }
);

Dashboard.displayName = "Dashboard";

export default Dashboard;

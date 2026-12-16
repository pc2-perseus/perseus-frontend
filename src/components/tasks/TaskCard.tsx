import React from "react";
import {
    Box,
    Button,
    Grid,
    Paper,
    Theme,
    useMediaQuery,
    useTheme,
} from "@mui/material";

import AuthContext from "../../contexts/AuthContext.ts";
import ConfigContext from "../../contexts/ConfigContext.ts";
import FrontendConfiguration from "../../interfaces/FrontendConfiguration.ts";
import parseMarkdown from "../../dynamic-forms/core/parseMarkdown.ts";
import { projectTypeColor } from "../../utils/projectTypeColor.ts";
import LoadingBar from "../LoadingBar.tsx";

export interface TaskCardData {
    id: string;
    title: string;
    project_id: string;
    project_type: string | null;
    assignee: string | null;
}

export default function TaskCard({
    task,
    busy,
    onPrimaryAction,
    onUnassign,
}: {
    task: TaskCardData;
    busy: boolean;
    onPrimaryAction: () => void;
    onUnassign: () => void;
}): React.ReactElement {
    const authContextData = React.useContext(AuthContext);
    const frontendConfig: FrontendConfiguration | null =
        React.useContext(ConfigContext);
    const theme: Theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
    const isCurrentUserAssignee = task.assignee === authContextData?.username;

    return (
        <Paper
            elevation={16}
            sx={{
                p: 0,
                my: 1,
                display: "flex",
                flexDirection: isSmallScreen ? "column" : "row",
            }}
        >
            <Box
                sx={{
                    writingMode: isSmallScreen
                        ? "horizontal-tb"
                        : "vertical-lr",
                    transform: isSmallScreen ? "none" : "scale(-1, -1)",
                    textAlign: "center",
                    fontSize: isSmallScreen ? "0.8rem" : "19px",
                    px: 1,
                    py: isSmallScreen ? 0.5 : 1,
                    background: projectTypeColor(
                        task.project_type,
                        frontendConfig
                    ),
                    borderTopRightRadius: isSmallScreen ? 0 : "4px",
                    borderBottomRightRadius: isSmallScreen ? 0 : "4px",
                }}
            >
                {task.project_type === null ? "unknown" : task.project_type}
            </Box>
            <Grid container sx={{ flexGrow: 2, p: 2 }}>
                <Grid size={{ xs: 9, xl: 10 }}>
                    <Box
                        sx={{
                            a: {
                                color: theme.palette.primary.main,
                                textDecoration: "none",
                            },
                        }}
                    >
                        {parseMarkdown(task.title)}
                    </Box>
                </Grid>
                <Grid size={{ xs: 3, xl: 2 }}>
                    {busy ? (
                        <LoadingBar />
                    ) : (
                        <>
                            <Button
                                variant="contained"
                                size="small"
                                disabled={
                                    task.assignee !== null &&
                                    !isCurrentUserAssignee
                                }
                                color="primary"
                                onClick={onPrimaryAction}
                                fullWidth
                            >
                                {task.assignee === null
                                    ? "assign myself"
                                    : isCurrentUserAssignee
                                      ? "continue editing"
                                      : "Assignee: " + task.assignee}
                            </Button>
                            {isCurrentUserAssignee ? (
                                <Button
                                    variant="contained"
                                    color="secondary"
                                    size="small"
                                    fullWidth
                                    sx={{ mt: 1 }}
                                    onClick={onUnassign}
                                >
                                    unassign task
                                </Button>
                            ) : null}
                        </>
                    )}
                </Grid>
            </Grid>
        </Paper>
    );
}

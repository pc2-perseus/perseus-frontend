import React from "react";
import {
    Box,
    Card,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";
import ExpandableText from "../../../ExpandableText.tsx";
import Project from "../../../../interfaces/Project.ts";
import FrontendConfiguration from "../../../../interfaces/FrontendConfiguration.ts";
import { stateTypeColor } from "../../../../utils/stateTypeColor.ts";
import { stateTypeName } from "../../../../utils/stateTypeName.ts";
import {
    formatRichNoteText,
    hasRichNoteText,
} from "../utils/noteFormatting.ts";

interface ProjectEventHistoryProps {
    project: Project;
    frontendConfig: FrontendConfiguration | null;
    isSmallScreen: boolean;
    currentUsername?: string;
}

export default function ProjectEventHistory({
    project,
    frontendConfig,
    isSmallScreen,
    currentUsername,
}: ProjectEventHistoryProps): React.ReactElement {
    return (
        <Box sx={{ mt: 2 }}>
            <Card variant="outlined">
                <TableContainer sx={{ maxHeight: "300px", overflowX: "auto" }}>
                    <Table
                        sx={{
                            width: "100%",
                            minWidth: isSmallScreen ? 720 : 0,
                        }}
                        size="small"
                        stickyHeader
                    >
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ minWidth: 120 }}>
                                    Action
                                </TableCell>
                                <TableCell sx={{ minWidth: 260 }}>
                                    Comment
                                </TableCell>
                                <TableCell sx={{ minWidth: 120 }}>By</TableCell>
                                <TableCell sx={{ minWidth: 220 }}>
                                    Time
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {project.state_machine.events
                                .sort(
                                    (e1, e2) =>
                                        new Date(e2.occurred).getTime() -
                                        new Date(e1.occurred).getTime()
                                )
                                .map((event, index: number) => {
                                    const borderStyle =
                                        index + 1 ===
                                        project.state_machine.events.length
                                            ? { borderBottomWidth: "0px" }
                                            : {};

                                    return (
                                        <TableRow
                                            key={index}
                                            sx={{
                                                background: stateTypeColor(
                                                    event.state_id,
                                                    frontendConfig
                                                ),
                                            }}
                                        >
                                            <TableCell
                                                sx={{
                                                    ...borderStyle,
                                                    minWidth: 120,
                                                }}
                                            >
                                                {stateTypeName(
                                                    event.state_id,
                                                    frontendConfig
                                                )}
                                            </TableCell>
                                            <TableCell
                                                sx={{
                                                    ...borderStyle,
                                                    minWidth: 260,
                                                    verticalAlign: "top",
                                                    textarea: {
                                                        overflow: "hidden",
                                                    },
                                                }}
                                            >
                                                <ExpandableText
                                                    content={
                                                        event.state_id ===
                                                        "NOTE"
                                                            ? formatRichNoteText(
                                                                  event.comment,
                                                                  currentUsername
                                                              )
                                                            : event.comment
                                                    }
                                                    isHtml={hasRichNoteText(
                                                        event.comment
                                                    )}
                                                />
                                            </TableCell>
                                            <TableCell
                                                sx={{
                                                    ...borderStyle,
                                                    minWidth: 120,
                                                    verticalAlign: "top",
                                                }}
                                            >
                                                {event.by}
                                            </TableCell>
                                            <TableCell
                                                sx={{
                                                    ...borderStyle,
                                                    minWidth: 220,
                                                    whiteSpace: "nowrap",
                                                    verticalAlign: "top",
                                                }}
                                            >
                                                {new Date(
                                                    event.occurred
                                                ).toUTCString()}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </Box>
    );
}

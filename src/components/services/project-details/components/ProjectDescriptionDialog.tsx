import React from "react";
import {
    AppBar,
    Box,
    Dialog,
    IconButton,
    Toolbar,
    Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Project from "../../../../interfaces/Project.ts";

export default function ProjectDescriptionDialog({
    project,
    open,
    onClose,
}: {
    project: Project;
    open: boolean;
    onClose: () => void;
}): React.ReactElement {
    const additionalDescription =
        (project.custom_fields["additional_description"] as {
            [key: string]: string | number;
        }) ?? {};

    return (
        <Dialog open={open} onClose={onClose} fullScreen>
            <AppBar sx={{ position: "relative" }}>
                <Toolbar>
                    <Typography sx={{ flex: 1 }} variant="h6" component="div">
                        {project.title}
                    </Typography>
                    <IconButton
                        edge="start"
                        color="inherit"
                        onClick={onClose}
                        aria-label="close"
                    >
                        <CloseIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>
            <Box sx={{ px: 3 }}>
                <table
                    style={{
                        borderCollapse: "separate",
                        borderSpacing: "0 1em",
                    }}
                >
                    <tbody>
                        <tr>
                            <td
                                style={{
                                    verticalAlign: "top",
                                    minWidth: "150px",
                                    maxWidth: "25%",
                                }}
                            >
                                Description:&nbsp;
                            </td>
                            <td>{project.description}</td>
                        </tr>
                        {Object.keys(additionalDescription).map(
                            (entryKey: string) => (
                                <tr key={entryKey}>
                                    <td style={{ verticalAlign: "top" }}>
                                        {entryKey}:&nbsp;
                                    </td>
                                    <td>{additionalDescription[entryKey]}</td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </Box>
        </Dialog>
    );
}

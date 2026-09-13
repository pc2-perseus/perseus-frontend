import React from "react";
import { Card, CardContent, Grid, Typography } from "@mui/material";
import { Dayjs } from "dayjs";

import Project from "../../../../interfaces/Project.ts";
import ActiveSelector from "../ActiveSelector.tsx";
import RuntimeSelector from "../RuntimeSelector.tsx";
import TextFieldProjectAttribute from "../TextFieldProjectAttribute.tsx";

export default function RuntimeCard({
    project,
    calls,
    workingCopy,
}: {
    project: Project;
    calls: string[];
    workingCopy: React.MutableRefObject<Project | null>;
}): React.ReactElement {
    return (
        <Card sx={{ my: 2 }}>
            <CardContent>
                <Typography variant="h5" sx={{ mb: 2 }}>
                    Runtime
                </Typography>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <RuntimeSelector
                            label="Start (UTC)"
                            value={project.start}
                            onChange={(value: Dayjs | null) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.start =
                                        value === null
                                            ? null
                                            : value.toDate().toISOString();
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <RuntimeSelector
                            label="End (UTC)"
                            value={project.end}
                            onChange={(value: Dayjs | null) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.end =
                                        value === null
                                            ? null
                                            : value.toDate().toISOString();
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextFieldProjectAttribute
                            label="Call"
                            value={project.call}
                            freeSolo
                            options={calls}
                            onChange={(value: string | null) => {
                                if (
                                    value !== null &&
                                    workingCopy.current !== null
                                ) {
                                    workingCopy.current.call = value;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <ActiveSelector
                            value={project.is_active}
                            onChange={(value: boolean) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.is_active = value;
                                }
                            }}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}

import React from "react";
import { Card, CardContent, Grid, Typography } from "@mui/material";

import Project from "../../../../interfaces/Project.ts";
import TextFieldProjectAttribute from "../TextFieldProjectAttribute.tsx";

export default function SourceCard({
    project,
    sourceNames,
    workingCopy,
}: {
    project: Project;
    sourceNames: string[];
    workingCopy: React.MutableRefObject<Project | null>;
}): React.ReactElement {
    return (
        <Card sx={{ my: 2 }}>
            <CardContent>
                <Typography variant="h5" sx={{ mb: 2 }}>
                    Source
                </Typography>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextFieldProjectAttribute
                            label="Source"
                            value={project.source?.name}
                            options={sourceNames}
                            onChange={(value: string | null) => {
                                const source = workingCopy.current?.source;
                                if (value !== null && source != null) {
                                    source.name = value;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextFieldProjectAttribute
                            label="Source ID"
                            value={project.source?.foreign_id}
                            onChange={(value: string | null) => {
                                const source = workingCopy.current?.source;
                                if (value !== null && source != null) {
                                    source.foreign_id = value;
                                }
                            }}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}

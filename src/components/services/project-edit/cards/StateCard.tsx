import React from "react";
import { Card, CardContent, Grid, Typography } from "@mui/material";

import Project from "../../../../interfaces/Project.ts";
import StatesSelector from "../StatesSelector.tsx";

export default function StateCard({
    project,
    states,
    workingCopy,
}: {
    project: Project;
    states: string[];
    workingCopy: React.MutableRefObject<Project | null>;
}): React.ReactElement {
    return (
        <Card sx={{ my: 2 }}>
            <CardContent>
                <Typography variant="h5" sx={{ mb: 2 }}>
                    State
                </Typography>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12 }}>
                        <StatesSelector
                            states={project.state_machine.current_states}
                            options={states}
                            onChange={(value: string[]) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.state_machine.current_states =
                                        value;
                                }
                            }}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}

import React from "react";
import { Card, CardContent, Grid, Typography } from "@mui/material";

import Project from "../../../../interfaces/Project.ts";
import ScientificField from "../../../../interfaces/ScientificField.ts";
import ScientificFieldsSelector from "../ScientificFieldsSelector.tsx";
import TextFieldProjectAttribute from "../TextFieldProjectAttribute.tsx";

export default function GeneralCard({
    project,
    projectTypes,
    scientificFieldOptions,
    workingCopy,
}: {
    project: Project;
    projectTypes: string[];
    scientificFieldOptions: ScientificField[];
    workingCopy: React.MutableRefObject<Project | null>;
}): React.ReactElement {
    return (
        <Card sx={{ my: 2 }}>
            <CardContent>
                <Typography variant="h5" sx={{ mb: 2 }}>
                    General
                </Typography>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextFieldProjectAttribute
                            label="Abbreviation"
                            value={project.abbreviation}
                            onChange={(value: string | null) => {
                                if (
                                    value !== null &&
                                    workingCopy.current !== null
                                ) {
                                    workingCopy.current.abbreviation = value;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextFieldProjectAttribute
                            label="Type"
                            value={project.project_type}
                            options={projectTypes}
                            onChange={(value: string | null) => {
                                if (
                                    value !== null &&
                                    workingCopy.current !== null
                                ) {
                                    workingCopy.current.project_type = value;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextFieldProjectAttribute
                            label="Title"
                            value={project.title}
                            onChange={(value: string | null) => {
                                if (
                                    value !== null &&
                                    workingCopy.current !== null
                                ) {
                                    workingCopy.current.title = value;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextFieldProjectAttribute
                            label="Description"
                            value={project.description}
                            onChange={(value: string | null) => {
                                if (
                                    value !== null &&
                                    workingCopy.current !== null
                                ) {
                                    workingCopy.current.description = value;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <ScientificFieldsSelector
                            scientificFields={project.scientific_fields}
                            options={scientificFieldOptions}
                            onChange={(value: ScientificField[]) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.scientific_fields =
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

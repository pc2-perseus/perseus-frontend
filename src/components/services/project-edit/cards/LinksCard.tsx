import React from "react";
import { Card, CardContent, Grid, Typography } from "@mui/material";

import Institute from "../../../../interfaces/Institute.ts";
import Organization from "../../../../interfaces/Organization.ts";
import Person from "../../../../interfaces/Person.ts";
import Project from "../../../../interfaces/Project.ts";
import AffiliationSelector from "../AffiliationSelector.tsx";
import PersonSelector from "../PersonSelector.tsx";
import TextFieldProjectAttribute from "../TextFieldProjectAttribute.tsx";

export default function LinksCard({
    project,
    persons,
    institutes,
    organizations,
    workingCopy,
}: {
    project: Project;
    persons: Person[];
    institutes: Institute[];
    organizations: Organization[];
    workingCopy: React.MutableRefObject<Project | null>;
}): React.ReactElement {
    return (
        <Card sx={{ my: 2 }}>
            <CardContent>
                <Typography variant="h5" sx={{ mb: 2 }}>
                    Links
                </Typography>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <PersonSelector
                            label="Principal Investigator"
                            personId={project.principal_investigator_id}
                            options={persons}
                            onChange={(value: Person | null) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.principal_investigator_id =
                                        value?._id ?? null;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <PersonSelector
                            label="Person of Contact"
                            personId={project.person_of_contact_id}
                            options={persons}
                            onChange={(value: Person | null) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.person_of_contact_id =
                                        value?._id ?? null;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <AffiliationSelector
                            affiliationId={project.affiliation_id}
                            institutes={institutes}
                            organizations={organizations}
                            onChange={(value: Institute | null) => {
                                if (workingCopy.current !== null) {
                                    workingCopy.current.affiliation_id =
                                        value?._id ?? null;
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextFieldProjectAttribute
                            label="Predecessor OID"
                            value={project.source?.predecessor_id}
                            onChange={(value: string | null) => {
                                const source = workingCopy.current?.source;
                                if (value !== null && source != null) {
                                    source.predecessor_id = value;
                                }
                            }}
                        />
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}

import React from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    IconButton,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

import Funding from "../../../../interfaces/Funding";
import Project from "../../../../interfaces/Project";

export default function FundingCard({
    project,
    workingCopy,
}: {
    project: Project;
    workingCopy: React.MutableRefObject<Project | null>;
}): React.ReactElement {
    const [currentFunding, setCurrentFunding] = React.useState<Funding[]>(
        project.funding ?? []
    );

    React.useEffect(() => {
        setCurrentFunding(project.funding ?? []);
    }, [project.funding]);

    const updateFunding = (
        index: number,
        field: keyof Funding,
        value: string
    ) => {
        if (workingCopy.current === null) {
            return;
        }

        const updatedFunding = [...currentFunding];

        updatedFunding[index] = {
            ...updatedFunding[index],
            [field]: value,
        };

        workingCopy.current.funding = updatedFunding;
        setCurrentFunding(updatedFunding);
    };

    const addFunding = () => {
        if (workingCopy.current === null) {
            return;
        }

        const newFunding: Funding = {
            _id: null,
            files: {},
            file_tags: {},
            agency: "",
            identifier: "",
        };

        const updatedFunding = [...currentFunding, newFunding];

        workingCopy.current.funding = updatedFunding;
        setCurrentFunding(updatedFunding);
    };

    const removeFunding = (index: number) => {
        if (workingCopy.current === null) {
            return;
        }

        const updatedFunding = currentFunding.filter(
            (_, currentIndex) => currentIndex !== index
        );

        workingCopy.current.funding = updatedFunding;
        setCurrentFunding(updatedFunding);
    };

    return (
        <Card sx={{ my: 2 }}>
            <CardContent>
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 2,
                    }}
                >
                    <Typography variant="h5">Funding</Typography>

                    <Button onClick={addFunding} startIcon={<AddIcon />}>
                        Add
                    </Button>
                </Box>

                <Grid container spacing={2}>
                    {currentFunding.map((item: Funding, index: number) => (
                        <React.Fragment key={item._id ?? index}>
                            <Grid size={{ xs: 12, md: 5 }}>
                                <TextField
                                    label="Agency"
                                    value={item.agency}
                                    onChange={(event) => {
                                        updateFunding(
                                            index,
                                            "agency",
                                            event.target.value
                                        );
                                    }}
                                    fullWidth
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 5 }}>
                                <TextField
                                    label="Identifier"
                                    value={item.identifier}
                                    onChange={(event) => {
                                        updateFunding(
                                            index,
                                            "identifier",
                                            event.target.value
                                        );
                                    }}
                                    fullWidth
                                />
                            </Grid>

                            <Grid
                                size={{ xs: 12, md: 2 }}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: {
                                        xs: "flex-end",
                                        md: "center",
                                    },
                                }}
                            >
                                <IconButton
                                    aria-label="remove funding"
                                    color="error"
                                    onClick={() => removeFunding(index)}
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </Grid>
                        </React.Fragment>
                    ))}
                </Grid>
            </CardContent>
        </Card>
    );
}

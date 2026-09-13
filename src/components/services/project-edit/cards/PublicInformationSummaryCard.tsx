import React from "react";
import {
    Box,
    Button,
    Card,
    CardContent,
    FormControlLabel,
    Grid,
    IconButton,
    Switch,
    TextField,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";

import PublicInformation from "../../../../interfaces/PublicInformation";
import Project from "../../../../interfaces/Project";
import { isValidUrl } from "../../../../utils/isValidUrl";

function createEmptyPublicInformation(): PublicInformation {
    return {
        _id: null,
        files: {},
        file_tags: {},
        approval: false,
        rejection_reason: null,
        title: "",
        description: "",
        links: [],
    };
}

export default function PublicInformationSummaryCard({
    project,
    workingCopy,
}: {
    project: Project;
    workingCopy: React.MutableRefObject<Project | null>;
}): React.ReactElement {
    const [publicInformation, setPublicInformation] =
        React.useState<PublicInformation | null>(
            project.public_information ?? null
        );

    React.useEffect(() => {
        setPublicInformation(project.public_information ?? null);
    }, [project.public_information]);

    const updatePublicInformation = (changes: Partial<PublicInformation>) => {
        if (workingCopy.current === null) {
            return;
        }

        const current =
            workingCopy.current.public_information ??
            createEmptyPublicInformation();

        const updated = {
            ...current,
            ...changes,
        };

        workingCopy.current.public_information = updated;
        setPublicInformation(updated);
    };

    const addPublicInformation = () => {
        const newPublicInformation = createEmptyPublicInformation();

        if (workingCopy.current === null) {
            return;
        }

        workingCopy.current.public_information = newPublicInformation;

        setPublicInformation(newPublicInformation);
    };

    const removePublicInformation = () => {
        if (workingCopy.current === null) {
            return;
        }

        workingCopy.current.public_information = null;
        setPublicInformation(null);
    };

    const addLink = () => {
        if (publicInformation === null) {
            return;
        }

        updatePublicInformation({
            links: [...publicInformation.links, ""],
        });
    };

    const updateLink = (index: number, value: string) => {
        if (publicInformation === null) {
            return;
        }

        const links = [...publicInformation.links];
        links[index] = value;

        updatePublicInformation({ links });
    };

    const removeLink = (index: number) => {
        if (publicInformation === null) {
            return;
        }

        const links = publicInformation.links.filter(
            (_, currentIndex) => currentIndex !== index
        );

        updatePublicInformation({ links });
    };

    if (publicInformation === null) {
        return (
            <Card sx={{ my: 2 }}>
                <CardContent>
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <Typography variant="h5">Public information</Typography>

                        <Button
                            startIcon={<AddIcon />}
                            onClick={addPublicInformation}
                        >
                            Add
                        </Button>
                    </Box>

                    <Typography
                        sx={{
                            mt: 2,
                            fontStyle: "italic",
                            color: "text.secondary",
                        }}
                    >
                        No public information configured.
                    </Typography>
                </CardContent>
            </Card>
        );
    }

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
                    <Typography variant="h5">Public information</Typography>

                    <Button
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={removePublicInformation}
                    >
                        Remove
                    </Button>
                </Box>

                <Grid container spacing={2}>
                    <Grid size={{ xs: 12 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={publicInformation.approval}
                                    onChange={(event) => {
                                        updatePublicInformation({
                                            approval: event.target.checked,
                                        });
                                    }}
                                />
                            }
                            label="Approved for public display"
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <TextField
                            label="Title"
                            value={publicInformation.title}
                            onChange={(event) => {
                                updatePublicInformation({
                                    title: event.target.value,
                                });
                            }}
                            fullWidth
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <TextField
                            label="Description"
                            value={publicInformation.description}
                            onChange={(event) => {
                                updatePublicInformation({
                                    description: event.target.value,
                                });
                            }}
                            multiline
                            minRows={4}
                            fullWidth
                        />
                    </Grid>

                    {!publicInformation.approval ? (
                        <Grid size={{ xs: 12 }}>
                            <TextField
                                label="Rejection reason"
                                value={publicInformation.rejection_reason ?? ""}
                                onChange={(event) => {
                                    updatePublicInformation({
                                        rejection_reason: event.target.value,
                                    });
                                }}
                                multiline
                                minRows={2}
                                fullWidth
                            />
                        </Grid>
                    ) : null}

                    <Grid size={{ xs: 12 }}>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                mb: 1,
                            }}
                        >
                            <Typography variant="subtitle1">Links</Typography>

                            <Button startIcon={<AddIcon />} onClick={addLink}>
                                Add link
                            </Button>
                        </Box>

                        <Grid container spacing={2}>
                            {publicInformation.links.map((link, index) => (
                                <React.Fragment key={index}>
                                    <Grid
                                        size={{
                                            xs: 12,
                                            md: 11,
                                        }}
                                    >
                                        <TextField
                                            type="url"
                                            label={`Link ${index + 1}`}
                                            value={link}
                                            onChange={(event) => {
                                                updateLink(
                                                    index,
                                                    event.target.value
                                                );
                                            }}
                                            error={!isValidUrl(link)}
                                            helperText={
                                                isValidUrl(link)
                                                    ? undefined
                                                    : "Please enter a valid URL"
                                            }
                                            fullWidth
                                        />
                                    </Grid>

                                    <Grid
                                        size={{
                                            xs: 12,
                                            md: 1,
                                        }}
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
                                            color="error"
                                            aria-label="remove link"
                                            onClick={() => removeLink(index)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </Grid>
                                </React.Fragment>
                            ))}
                        </Grid>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
}

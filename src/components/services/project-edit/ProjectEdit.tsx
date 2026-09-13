// React imports
import React from "react";

// MUI imports
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    Snackbar,
    TextField,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers";

// Custom imports
import Project from "../../../interfaces/Project.ts";
import getProject from "../../../api/project-details/getProject.ts";
import MaterialUICopyField from "../../../dynamic-forms/renderer/mui/MaterialUICopyField.tsx";
import ScientificField from "../../../interfaces/ScientificField.ts";
import Resource from "../../../interfaces/Resource.ts";
import Cluster from "../../../interfaces/Cluster.ts";
import getResourceManagerData from "../../../api/getResourceManagerData.ts";
import ResourceCard from "./ResourceCard.tsx";
import LimitCard from "./LimitCard.tsx";
import Limit from "../../../interfaces/Limit.ts";
import getProjectEditOptions from "../../../api/project-edit/getProjectEditOptions.ts";
import Person from "../../../interfaces/Person.ts";
import Institute from "../../../interfaces/Institute.ts";
import Organization from "../../../interfaces/Organization.ts";
import ResourceValue from "../../../interfaces/ResourceValue.ts";

import projectDiff from "../../../utils/projectDiff.ts";
import LimitValue from "../../../interfaces/LimitValue.ts";
import editProject from "../../../api/project-edit/editProject.ts";
import PageBackdrop from "../../PageBackdrop.tsx";
import LoadingBar from "../../LoadingBar.tsx";
import ResourcePriority from "../../../interfaces/ResourcePriority.ts";
import getPriorities from "../../../api/resource-priorities/getPriorities.ts";
import GeneralCard from "./cards/GeneralCard.tsx";
import LinksCard from "./cards/LinksCard.tsx";
import RuntimeCard from "./cards/RuntimeCard.tsx";
import SourceCard from "./cards/SourceCard.tsx";
import StateCard from "./cards/StateCard.tsx";
import FundingCard from "./cards/FundingCard.tsx";
import PublicInformationSummaryCard from "./cards/PublicInformationSummaryCard.tsx";

export default function ProjectEdit({
    projectId,
}: {
    projectId?: string;
}): React.ReactElement {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
    const [project, setProject] = React.useState<Project | null>(null);
    const [resources, setResources] = React.useState<Resource[]>([]);
    const [clusters, setClusters] = React.useState<Cluster[]>([]);
    const [limits, setLimits] = React.useState<Limit[]>([]);
    const [priorities, setPriorities] = React.useState<ResourcePriority[]>([]);
    const [diff, setDiff] = React.useState<string[]>([]);
    const [showDialog, setShowDialog] = React.useState<boolean>(false);
    const [showSnackbar, setShowSnackbar] = React.useState<boolean>(false);
    const [showBackdrop, setShowBackdrop] = React.useState<boolean>(false);

    const workingCopy = React.useRef<Project | null>(null);

    const [options, setOptions] = React.useState<{
        source_names: string[];
        project_types: string[];
        scientific_fields: ScientificField[];
        calls: string[];
        persons: Person[];
        institutes: Institute[];
        organizations: Organization[];
        states: string[];
    }>({
        source_names: [],
        project_types: [],
        scientific_fields: [],
        calls: [],
        persons: [],
        institutes: [],
        organizations: [],
        states: [],
    });

    function openSaveDialog() {
        if (project !== null && workingCopy.current !== null) {
            const currentDiff: string[] = projectDiff(
                project,
                workingCopy.current
            );
            setDiff(currentDiff);
            if (currentDiff.length > 0) {
                setShowDialog(true);
            } else {
                setShowSnackbar(true);
            }
        } else {
            setDiff([]);
        }
    }

    function submitChanges() {
        if (workingCopy.current !== null) {
            setShowBackdrop(true);
            editProject(
                workingCopy.current,
                `${
                    diff.filter(
                        (item: string) =>
                            ![
                                "Changes regarding requested resources:",
                                "Changes regarding granted resources:",
                                "Changes regarding requested limits:",
                                "Changes regarding granted limits:",
                            ].includes(item)
                    ).length
                } change(s):\n` + diff.join("\n")
            ).then((data: boolean) => {
                setShowBackdrop(false);
                if (data) {
                    window.location.href = `${import.meta.env.BASE_URL}ProjectSearch/${projectId}`;
                }
            });
        }
    }

    React.useEffect(() => {
        getResourceManagerData().then(
            (data: {
                clusters: Cluster[];
                resources: Resource[];
                limits: Limit[];
            }) => {
                setClusters(data.clusters);
                setResources(data.resources);
                setLimits(data.limits);
            }
        );
        getProjectEditOptions().then(
            (data: {
                source_names: string[];
                project_types: string[];
                scientific_fields: ScientificField[];
                calls: string[];
                persons: Person[];
                institutes: Institute[];
                organizations: Organization[];
                states: string[];
            }) => {
                setOptions(data);
            }
        );
        getPriorities().then((data: ResourcePriority[]) => setPriorities(data));
    }, []);

    React.useEffect(() => {
        if (projectId === undefined) {
            setProject(null);
        } else {
            getProject(projectId).then((data: Project | null) => {
                workingCopy.current = JSON.parse(JSON.stringify(data));
                setProject(data);
            });
        }
    }, [projectId]);

    React.useEffect(() => {
        if (project === null) {
            return;
        } else if (
            project.abbreviation !== null &&
            project.abbreviation.trim().length > 0
        ) {
            document.title = "Edit " + project.abbreviation + " - PERSEUS";
        } else if (project.source !== null) {
            document.title =
                "Edit #" +
                project.source.foreign_id +
                " (" +
                project.source.name +
                ") - PERSEUS";
        } else if (project.title !== null && project.title.trim().length > 0) {
            document.title = "Edit " + project.title + " - PERSEUS";
        }
    }, [project]);

    if (
        project === null ||
        workingCopy.current === null ||
        options.persons.length === 0
    ) {
        return <LoadingBar />;
    }

    return (
        <>
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="de">
                <Grid container spacing={2} sx={{ mt: 1 }}>
                    <Grid size={{ xs: 12, md: 5, lg: 4 }}>
                        <Typography variant={isSmallScreen ? "h4" : "h3"}>
                            Edit project
                        </Typography>
                    </Grid>
                    <Grid size={{ xs: 12, md: 7, lg: 8 }}>
                        <MaterialUICopyField
                            config={{
                                type: "copyitem",
                                id: "",
                                label: "PERSEUS OID",
                                value: project._id === null ? "" : project._id,
                            }}
                        />
                    </Grid>
                </Grid>

                <SourceCard
                    project={project}
                    sourceNames={options.source_names}
                    workingCopy={workingCopy}
                />

                <GeneralCard
                    project={project}
                    projectTypes={options.project_types}
                    scientificFieldOptions={options.scientific_fields}
                    workingCopy={workingCopy}
                />

                <RuntimeCard
                    project={project}
                    calls={options.calls}
                    workingCopy={workingCopy}
                />

                <FundingCard project={project} workingCopy={workingCopy} />

                <PublicInformationSummaryCard
                    project={project}
                    workingCopy={workingCopy}
                />

                <LinksCard
                    project={project}
                    persons={options.persons}
                    institutes={options.institutes}
                    organizations={options.organizations}
                    workingCopy={workingCopy}
                />

                <ResourceCard
                    title="Requested resources"
                    resourceValues={project.requested_resources}
                    clusters={clusters}
                    resources={resources}
                    priorities={priorities}
                    projectStart={workingCopy.current?.start}
                    projectEnd={workingCopy.current?.end}
                    onChange={(values: ResourceValue[]) => {
                        if (workingCopy.current !== null) {
                            workingCopy.current.requested_resources = values;
                        }
                    }}
                />

                <ResourceCard
                    title="Granted resources"
                    resourceValues={project.granted_resources}
                    clusters={clusters}
                    resources={resources}
                    priorities={priorities}
                    projectStart={workingCopy.current?.start}
                    projectEnd={workingCopy.current?.end}
                    onChange={(values: ResourceValue[]) => {
                        if (workingCopy.current !== null) {
                            workingCopy.current.granted_resources = values;
                        }
                    }}
                />

                <LimitCard
                    title="Requested limits"
                    limitValues={project.requested_limits}
                    limits={limits}
                    projectStart={workingCopy.current?.start}
                    projectEnd={workingCopy.current?.end}
                    onChange={(values: LimitValue[]) => {
                        if (workingCopy.current !== null) {
                            workingCopy.current.requested_limits = values;
                        }
                    }}
                />

                <LimitCard
                    title="Granted limits"
                    limitValues={project.granted_limits}
                    limits={limits}
                    projectStart={workingCopy.current?.start}
                    projectEnd={workingCopy.current?.end}
                    onChange={(values: LimitValue[]) => {
                        if (workingCopy.current !== null) {
                            workingCopy.current.granted_limits = values;
                        }
                    }}
                />

                <StateCard
                    project={project}
                    states={options.states}
                    workingCopy={workingCopy}
                />

                <Box
                    sx={{
                        my: 2,
                        display: "flex",
                        flexDirection: { xs: "column-reverse", sm: "row" },
                        justifyContent: "flex-end",
                        gap: 2,
                    }}
                >
                    <Button
                        variant="contained"
                        color="warning"
                        onClick={() => {
                            window.location.reload();
                        }}
                        fullWidth={isSmallScreen}
                    >
                        Reset changes
                    </Button>
                    <Button
                        variant="contained"
                        onClick={openSaveDialog}
                        fullWidth={isSmallScreen}
                    >
                        Save changes
                    </Button>
                </Box>
                <Snackbar
                    open={showSnackbar}
                    autoHideDuration={3000}
                    onClose={() => {
                        setShowSnackbar(false);
                    }}
                    sx={{ mb: 10 }}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    message="No changes made yet"
                />
                <Dialog
                    open={showDialog}
                    onClose={() => {
                        setShowDialog(false);
                    }}
                    maxWidth="md"
                    fullWidth
                >
                    <DialogTitle>Save changes</DialogTitle>
                    <DialogContent>
                        <Typography>
                            Please note that saved changes lead to direct data
                            manipulation on the project object in the database.
                            Please be sure that you only made changes you
                            intended to:
                        </Typography>
                        <TextField
                            label="Changes"
                            defaultValue={diff.join("\n")}
                            slotProps={{
                                input: {
                                    readOnly: true,
                                },
                            }}
                            sx={{ mt: 3 }}
                            multiline
                            fullWidth
                        />
                    </DialogContent>
                    <DialogActions>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={() => {
                                setShowDialog(false);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button variant="contained" onClick={submitChanges}>
                            Save changes
                        </Button>
                    </DialogActions>
                </Dialog>
            </LocalizationProvider>
            <PageBackdrop open={showBackdrop} />
        </>
    );
}

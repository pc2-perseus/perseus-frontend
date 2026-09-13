// React imports
import React from "react";

// MUI imports
import {
    Autocomplete,
    Box,
    Button,
    Card,
    CardContent,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    InputAdornment,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers";

// Icon imports
import AddIcon from "@mui/icons-material/Add";

// Custom imports
import sortResourceValues from "../../../utils/sortResourceValues.ts";
import ResourceValue from "../../../interfaces/ResourceValue.ts";
import Resource from "../../../interfaces/Resource.ts";
import Cluster from "../../../interfaces/Cluster.ts";
import ResourceCardRow from "./ResourceCardRow.tsx";
import clusterMatch from "../../../utils/clusterMatch.ts";

// Other imports
import dayjs, { Dayjs } from "dayjs";
import ResourcePriority from "../../../interfaces/ResourcePriority.ts";
import DecimalTextField from "../../DecimalTextField.tsx";
import {
    decimalInputToNumber,
    scaledDecimalInputToNumber,
    scaledValueToDecimalString,
} from "../../../utils/decimalUnits.ts";
import clampResourceValue from "../../../utils/clampResourceValue.ts";

export default function ResourceCard({
    title,
    resourceValues,
    clusters,
    resources,
    priorities,
    projectStart,
    projectEnd,
    onChange,
}: {
    title: string;
    resourceValues: ResourceValue[];
    clusters: Cluster[];
    resources: Resource[];
    priorities: ResourcePriority[];
    projectStart: string | null;
    projectEnd: string | null;
    onChange: (values: ResourceValue[]) => void;
}): React.ReactElement {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
    const activeClusterIds = React.useMemo(
        () =>
            new Set(
                clusters
                    .filter((cluster: Cluster) => cluster.is_active)
                    .map((cluster: Cluster) => cluster.id)
            ),
        [clusters]
    );
    const selectableResources = React.useMemo(
        () =>
            resources.filter((resource: Resource) =>
                activeClusterIds.has(resource.cluster_id)
            ),
        [activeClusterIds, resources]
    );
    const [currentValues, setCurrentValues] = React.useState<ResourceValue[]>(
        sortResourceValues(resourceValues, resources, clusters)
    );
    const [openDialog, setOpenDialog] = React.useState<boolean>(false);
    const [newResourceValue, setNewResourceValue] =
        React.useState<ResourceValue>({
            _id: null,
            files: {},
            file_tags: {},
            resource_id: "",
            value: 0,
            start:
                projectStart === null ? new Date().toISOString() : projectStart,
            end: projectEnd === null ? new Date().toISOString() : projectEnd,
            compute_project_id: null,
            partitions: [],
            overwrites: [],
            priority: 0,
            blocked: false,
        });
    const [newResourceSelection, setNewResourceSelection] =
        React.useState<Resource | null>(null);
    const [valueClampWarning, setValueClampWarning] = React.useState<
        "minimum" | "maximum" | null
    >(null);

    function updateResourceValue(value: ResourceValue, index: number) {
        value.value = clampResourceValue(
            value.value,
            selectableResources.find(
                (resource: Resource) => resource.id === value.resource_id
            ) ??
                resources.find(
                    (resource: Resource) => resource.id === value.resource_id
                )
        );
        currentValues[index] = value;
        setCurrentValues(
            JSON.parse(
                JSON.stringify(
                    sortResourceValues(currentValues, resources, clusters)
                )
            )
        );
    }

    function deleteResourceValue(index: number) {
        currentValues.splice(index, 1);
        setCurrentValues(
            JSON.parse(
                JSON.stringify(
                    sortResourceValues(currentValues, resources, clusters)
                )
            )
        );
    }

    function addResourceValue() {
        currentValues.push({
            ...newResourceValue,
            value: clampResourceValue(
                newResourceValue.value,
                newResourceSelection
            ),
        });
        setCurrentValues(
            JSON.parse(
                JSON.stringify(
                    sortResourceValues(currentValues, resources, clusters)
                )
            )
        );
        setOpenDialog(false);
        setNewResourceValue({
            _id: null,
            files: {},
            file_tags: {},
            resource_id: "",
            value: 0,
            start:
                projectStart === null ? new Date().toISOString() : projectStart,
            end: projectEnd === null ? new Date().toISOString() : projectEnd,
            compute_project_id: null,
            partitions: [],
            overwrites: [],
            priority: 0,
            blocked: false,
        });
        setNewResourceSelection(null);
        setValueClampWarning(null);
    }

    function closeAddResourceDialog() {
        setOpenDialog(false);
    }

    React.useEffect(() => {
        onChange(currentValues);
    }, [currentValues]);

    return (
        <Card sx={{ my: 2 }}>
            <CardContent>
                <Box
                    sx={{
                        width: "100%",
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        gap: 1,
                        justifyContent: "space-between",
                    }}
                >
                    <Typography variant="h5" sx={{ mb: 2 }}>
                        {title}
                    </Typography>
                    <Button
                        fullWidth={isSmallScreen}
                        onClick={() => {
                            setOpenDialog(true);
                        }}
                    >
                        Add
                        <AddIcon />
                    </Button>
                </Box>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12 }}>
                        <TableContainer sx={{ overflowX: "auto" }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Resource</TableCell>
                                        <TableCell>Cluster</TableCell>
                                        <TableCell>Compute Project</TableCell>
                                        <TableCell>Start (UTC)</TableCell>
                                        <TableCell>End (UTC)</TableCell>
                                        <TableCell>Partitions</TableCell>
                                        <TableCell>Priority</TableCell>
                                        <TableCell>Value</TableCell>
                                        <TableCell />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {currentValues.map(
                                        (rv: ResourceValue, index: number) => (
                                            <ResourceCardRow
                                                key={index}
                                                index={index}
                                                value={rv}
                                                resources={resources}
                                                clusters={clusters}
                                                priorities={priorities}
                                                onChange={updateResourceValue}
                                                onDelete={deleteResourceValue}
                                                isSmallScreen={isSmallScreen}
                                            />
                                        )
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Grid>
                </Grid>
            </CardContent>
            <Dialog
                open={openDialog}
                onClose={closeAddResourceDialog}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle>Add resource</DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 3 }}>
                        <Autocomplete
                            renderInput={(params) => (
                                <TextField label="Resource" {...params} />
                            )}
                            options={selectableResources}
                            isOptionEqualToValue={(
                                option: Resource,
                                value: Resource
                            ) => option.id === value.id}
                            getOptionLabel={(option: Resource) =>
                                clusterMatch(
                                    { resource_id: option.id },
                                    resources,
                                    clusters
                                )?.name +
                                " - " +
                                option.name
                            }
                            value={newResourceSelection}
                            onChange={(_, value: Resource | null, reason) => {
                                if (value !== null) {
                                    setNewResourceSelection(value);
                                    setValueClampWarning(null);
                                    newResourceValue.resource_id = value.id;
                                    newResourceValue.partitions = [
                                        ...value.default_partitions,
                                    ];
                                    newResourceValue.value = clampResourceValue(
                                        value.default_value ?? 0,
                                        value
                                    );
                                    setNewResourceValue(
                                        JSON.parse(
                                            JSON.stringify(newResourceValue)
                                        )
                                    );
                                } else if (reason === "clear") {
                                    setNewResourceSelection(null);
                                    setValueClampWarning(null);
                                    newResourceValue.resource_id = "";
                                    newResourceValue.partitions = [];
                                    newResourceValue.value = 0;
                                    setNewResourceValue(
                                        JSON.parse(
                                            JSON.stringify(newResourceValue)
                                        )
                                    );
                                }
                            }}
                            fullWidth
                        />
                        <DateTimePicker
                            label="Start (UTC)"
                            value={dayjs(newResourceValue.start)}
                            timezone="UTC"
                            slotProps={{
                                textField: { fullWidth: true },
                            }}
                            onChange={(newValue: Dayjs | null) => {
                                if (newValue !== null) {
                                    newResourceValue.start = newValue
                                        .toDate()
                                        .toISOString();
                                    setNewResourceValue(
                                        JSON.parse(
                                            JSON.stringify(newResourceValue)
                                        )
                                    );
                                }
                            }}
                        />
                        <DateTimePicker
                            label="End (UTC)"
                            value={dayjs(newResourceValue.end)}
                            timezone="UTC"
                            slotProps={{
                                textField: { fullWidth: true },
                            }}
                            onChange={(newValue: Dayjs | null) => {
                                if (newValue !== null) {
                                    newResourceValue.end = newValue
                                        .toDate()
                                        .toISOString();
                                    setNewResourceValue(
                                        JSON.parse(
                                            JSON.stringify(newResourceValue)
                                        )
                                    );
                                }
                            }}
                        />
                        <Autocomplete
                            renderInput={(params) => (
                                <TextField {...params} label="Partitions" />
                            )}
                            multiple
                            value={newResourceValue.partitions}
                            options={[]}
                            onChange={(_, values: string[] | null) => {
                                if (values === null) {
                                    values = [];
                                }
                                newResourceValue.partitions = values;
                                setNewResourceValue(
                                    JSON.parse(JSON.stringify(newResourceValue))
                                );
                            }}
                            freeSolo
                            fullWidth
                        />
                        <DecimalTextField
                            label="Value"
                            value={
                                newResourceSelection !== null
                                    ? scaledValueToDecimalString(
                                          newResourceValue.value,
                                          newResourceSelection.display_unit_factor
                                      )
                                    : newResourceValue.value.toString()
                            }
                            slotProps={{
                                input: {
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            {newResourceSelection?.display_unit}
                                        </InputAdornment>
                                    ),
                                },
                            }}
                            onValueChange={(newValue: string) => {
                                const enteredValue =
                                    newResourceSelection === null
                                        ? decimalInputToNumber(newValue)
                                        : scaledDecimalInputToNumber(
                                              newValue,
                                              newResourceSelection.display_unit_factor
                                          );
                                setValueClampWarning(
                                    newResourceSelection?.maximum !== null &&
                                        newResourceSelection?.maximum !==
                                            undefined &&
                                        enteredValue >
                                            newResourceSelection.maximum
                                        ? "maximum"
                                        : newResourceSelection?.minimum !==
                                                null &&
                                            newResourceSelection?.minimum !==
                                                undefined &&
                                            enteredValue <
                                                newResourceSelection.minimum
                                          ? "minimum"
                                          : null
                                );
                                newResourceValue.value = clampResourceValue(
                                    enteredValue,
                                    newResourceSelection
                                );
                                setNewResourceValue(
                                    JSON.parse(JSON.stringify(newResourceValue))
                                );
                            }}
                            helperText={
                                valueClampWarning !== null &&
                                newResourceSelection !== null
                                    ? valueClampWarning === "maximum"
                                        ? `Value is too high. The max value is ${scaledValueToDecimalString(newResourceSelection.maximum ?? 0, newResourceSelection.display_unit_factor)}. Automatically set to max value.`
                                        : `Value is too low. The minimum value is ${scaledValueToDecimalString(newResourceSelection.minimum ?? 0, newResourceSelection.display_unit_factor)}. Automatically set to minimum value.`
                                    : undefined
                            }
                            error={valueClampWarning !== null}
                            fullWidth
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={closeAddResourceDialog} variant="outlined">
                        Back
                    </Button>
                    <Button variant="contained" onClick={addResourceValue}>
                        Add resource
                    </Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
}

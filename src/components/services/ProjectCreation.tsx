// React imports
import React from "react";

// MUI imports
import {
    Alert,
    Autocomplete,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

// Other imports
import dayjs, { Dayjs } from "dayjs";
import updateLocale from "dayjs/plugin/updateLocale";
import "dayjs/locale/de";
import utc from "dayjs/plugin/utc";
import postProjectCreate from "../../api/postProjectCreate.ts";
import getProjectCreateOptions from "../../api/getProjectCreateOptions.ts";
import getAPIErrorMessage from "../../api/getAPIErrorMessage.ts";
import LoadingBar from "../LoadingBar.tsx";

dayjs.extend(utc);
dayjs.extend(updateLocale);
dayjs.updateLocale("de", {
    weekStart: 1,
});

export default function ProjectCreation(): React.ReactElement {
    const [title, setTitle] = React.useState<string>("");
    const [abbreviation, setAbbreviation] = React.useState<string>("");
    const [start, setStart] = React.useState<Dayjs | null>(null);
    const [end, setEnd] = React.useState<Dayjs | null>(null);
    const [type, setType] = React.useState<string>("");
    const [call, setCall] = React.useState<string>("");
    const [stateMachineId, setStateMachineId] = React.useState<string | null>(
        null
    );

    const [availableTypes, setAvailableTypes] = React.useState<string[]>([]);
    const [availableCalls, setAvailableCalls] = React.useState<string[]>([]);
    const [availableStateMachines, setAvailableStateMachines] = React.useState<
        string[]
    >([]);
    const [loadingOptions, setLoadingOptions] = React.useState<boolean>(true);
    const [optionsError, setOptionsError] = React.useState<string>("");
    const [creationError, setCreationError] = React.useState<string>("");
    const [creating, setCreating] = React.useState<boolean>(false);

    function createProject() {
        if (start !== null && end !== null) {
            setCreating(true);
            setCreationError("");
            postProjectCreate(
                title,
                abbreviation,
                start.toISOString(),
                end.add(1, "d").subtract(1, "s").toISOString(),
                type,
                call,
                stateMachineId
            )
                .then((result) => {
                    if (result.success && result.oid !== null) {
                        window.location.href = `${import.meta.env.BASE_URL}ProjectEdit/${result.oid}`;
                    } else {
                        setCreationError(result.message);
                        setCreating(false);
                    }
                })
                .catch((error: unknown) => {
                    setCreationError(
                        getAPIErrorMessage(
                            error,
                            "The project could not be created."
                        )
                    );
                    setCreating(false);
                });
        }
    }

    React.useEffect(() => {
        getProjectCreateOptions()
            .then((result) => {
                setAvailableCalls(result.calls);
                setAvailableTypes(result.types);
                const orderedStateMachines: string[] =
                    result.state_machines.includes("default")
                        ? [
                              "default",
                              ...result.state_machines.filter(
                                  (stateMachine) => stateMachine !== "default"
                              ),
                          ]
                        : [...result.state_machines];
                setAvailableStateMachines(orderedStateMachines);
                setStateMachineId(
                    orderedStateMachines.includes("default")
                        ? "default"
                        : (orderedStateMachines[0] ?? null)
                );
                setOptionsError(result.message);
                setLoadingOptions(false);
            })
            .catch((error: unknown) => {
                setOptionsError(
                    getAPIErrorMessage(
                        error,
                        "The project creation options could not be loaded."
                    )
                );
                setLoadingOptions(false);
            });
    }, []);

    if (loadingOptions) {
        return <LoadingBar />;
    }

    return (
        <>
            <Stack spacing={2}>
                {optionsError.length > 0 && (
                    <Alert severity="error">{optionsError}</Alert>
                )}
                {creationError.length > 0 && (
                    <Alert severity="error">{creationError}</Alert>
                )}
                <TextField
                    variant="outlined"
                    label="Title"
                    value={title}
                    onChange={(e) => setTitle(e.currentTarget.value)}
                    fullWidth
                />
                <TextField
                    variant="outlined"
                    label="Abbreviation"
                    value={abbreviation}
                    onChange={(e) => setAbbreviation(e.currentTarget.value)}
                    fullWidth
                />
                <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale="de"
                >
                    <DatePicker
                        label="Start"
                        slotProps={{ textField: { fullWidth: true } }}
                        sx={{ mt: 2 }}
                        value={start}
                        timezone="UTC"
                        onChange={(newValue) => {
                            setStart(newValue);
                            if (newValue !== null) {
                                setEnd(newValue.add(1, "y").subtract(1, "d"));
                            }
                            return;
                        }}
                    />
                </LocalizationProvider>
                <LocalizationProvider
                    dateAdapter={AdapterDayjs}
                    adapterLocale="de"
                >
                    <DatePicker
                        label="End"
                        slotProps={{ textField: { fullWidth: true } }}
                        sx={{ mt: 2 }}
                        value={end}
                        timezone="UTC"
                        onChange={(newValue) => setEnd(newValue)}
                    />
                </LocalizationProvider>
                <Autocomplete
                    renderInput={(params) => (
                        <TextField {...params} label="Type" />
                    )}
                    options={availableTypes}
                    value={type}
                    freeSolo
                    fullWidth
                    onChange={(_, value) => {
                        if (value !== null) {
                            setType(value);
                        }
                    }}
                />
                <Autocomplete
                    renderInput={(params) => (
                        <TextField {...params} label="Call" />
                    )}
                    options={availableCalls}
                    freeSolo
                    value={call}
                    fullWidth
                    onChange={(_, value) => {
                        if (value !== null) {
                            setCall(value);
                        }
                    }}
                />
                {availableStateMachines.length > 0 && (
                    <FormControl fullWidth>
                        <InputLabel id="state-machine-label">
                            State Machine
                        </InputLabel>
                        <Select
                            labelId="state-machine-label"
                            label="State Machine"
                            value={stateMachineId ?? ""}
                            onChange={(event) => {
                                setStateMachineId(event.target.value);
                            }}
                        >
                            {availableStateMachines.map((stateMachine) => (
                                <MenuItem
                                    key={stateMachine}
                                    value={stateMachine}
                                >
                                    {stateMachine}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                )}
            </Stack>
            <Button
                variant="contained"
                onClick={createProject}
                disabled={creating || optionsError.length > 0}
                sx={{ float: "right", mt: 2 }}
            >
                Add project
            </Button>
        </>
    );
}

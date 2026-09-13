import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from "@mui/material";
import React from "react";
import { WorkflowTrigger } from "../../../interfaces/WorkflowTrigger.ts";
import verifyWorkflowTrigger from "../../../api/workflow-manager/verifyWorkflowTrigger.ts";
import { stripId } from "../../../api/workflow-manager/WorkflowPayload.ts";

export default function TriggerDialog({
    trigger,
    isNew,
    setTrigger,
    onSave,
}: {
    trigger: WorkflowTrigger | null;
    isNew: boolean;
    setTrigger: (trigger: WorkflowTrigger | null) => void;
    onSave: (trigger: WorkflowTrigger) => void;
}): React.ReactElement {
    const [validating, setValidating] = React.useState<boolean>(false);
    const [error, setError] = React.useState<string | null>(null);

    function close() {
        setTrigger(null);
        setError(null);
    }

    async function submit() {
        if (trigger === null) {
            return;
        }

        setValidating(true);
        const validationError: string | null = await verifyWorkflowTrigger(
            stripId(trigger)
        );
        setValidating(false);

        if (validationError !== null) {
            setError(validationError);
            return;
        }

        setError(null);
        onSave(trigger);
        setTrigger(null);
    }

    return (
        <Dialog fullWidth maxWidth="sm" open={trigger !== null} onClose={close}>
            <DialogTitle>{isNew ? "Add" : "Edit"} trigger</DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 2 }}>
                    {error !== null && (
                        <Alert severity="error" onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}
                    <FormControl fullWidth>
                        <InputLabel>Trigger type</InputLabel>
                        <Select
                            label="Trigger type"
                            value={trigger?.type ?? "time"}
                            onChange={(event) => {
                                if (trigger === null) {
                                    return;
                                }
                                const type = event.target.value as
                                    "time" | "event";
                                setTrigger(
                                    type === "time"
                                        ? {
                                              id: trigger.id,
                                              type: "time",
                                              cron_schedule_expression: "",
                                          }
                                        : {
                                              id: trigger.id,
                                              type: "event",
                                              event: "",
                                          }
                                );
                            }}
                        >
                            <MenuItem value="time">Time</MenuItem>
                            <MenuItem value="event">Event</MenuItem>
                        </Select>
                    </FormControl>
                    {trigger?.type === "time" && (
                        <TextField
                            label="Cron schedule expression"
                            value={trigger.cron_schedule_expression}
                            fullWidth
                            helperText='Cron syntax with five fields (e.g. "0 * * * *" for hourly)'
                            onChange={(event) => {
                                setTrigger({
                                    ...trigger,
                                    cron_schedule_expression:
                                        event.currentTarget.value,
                                });
                            }}
                        />
                    )}
                    {trigger?.type === "event" && (
                        <TextField
                            label="Event name"
                            value={trigger.event}
                            fullWidth
                            onChange={(event) => {
                                setTrigger({
                                    ...trigger,
                                    event: event.currentTarget.value,
                                });
                            }}
                        />
                    )}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={close}>Cancel</Button>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={validating}
                    onClick={submit}
                >
                    {isNew ? "Add" : "Save"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

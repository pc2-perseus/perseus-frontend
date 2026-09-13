import {
    Alert,
    Autocomplete,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
} from "@mui/material";
import React from "react";
import WorkflowSubscription from "../../../../interfaces/WorkflowSubscription.ts";
import editWorkflowSubscription from "./editWorkflowSubscription.ts";
import Workflow from "../../../../interfaces/Workflow.ts";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs, { Dayjs } from "dayjs";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";

export default function EditDialog({
    subscription,
    setSubscription,
    workflows,
    subscribedWorkflowOids,
    initializeLoading,
    reloadData,
}: {
    subscription: WorkflowSubscription | null;
    setSubscription: (subscription: WorkflowSubscription | null) => void;
    workflows: Workflow[];
    subscribedWorkflowOids: Set<string>;
    initializeLoading: () => void;
    reloadData: () => void;
}): React.ReactElement {
    const [saving, setSaving] = React.useState<boolean>(false);
    const [error, setError] = React.useState<string | null>(null);

    async function submit() {
        setSaving(true);
        let success: boolean;
        try {
            success = await editWorkflowSubscription(subscription);
        } catch {
            success = false;
        }
        setSaving(false);

        if (!success) {
            setError(
                "Failed to save the workflow subscription. Please try again."
            );
            return;
        }

        setError(null);
        setSubscription(null);
        initializeLoading();
        reloadData();
    }

    const options: string[] = workflows
        .filter(
            (workflow) =>
                workflow._id !== null &&
                (!subscribedWorkflowOids.has(workflow._id) ||
                    workflow._id === subscription?.workflow_oid)
        )
        .map((workflow) => workflow._id as string);

    function getOptionLabel(workflow_oid: string): string {
        for (let i = 0; i < workflows.length; i++) {
            if (workflows[i]._id === workflow_oid) {
                return workflows[i].name;
            }
        }
        return "unknown";
    }

    return (
        <Dialog
            fullWidth
            maxWidth="md"
            open={subscription !== null}
            onClose={() => setSubscription(null)}
        >
            <DialogTitle>
                {subscription?._id === null ? "Add" : "Edit"} workflow
                subscription
            </DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 2 }}>
                    {error !== null && (
                        <Alert severity="error" onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}
                    <Autocomplete
                        renderInput={(params) => (
                            <TextField {...params} label="Workflow" />
                        )}
                        options={options}
                        getOptionLabel={getOptionLabel}
                        isOptionEqualToValue={(
                            option1: string,
                            option2: string
                        ) => option1 === option2}
                        value={
                            subscription === null ||
                            subscription?.workflow_oid === ""
                                ? null
                                : subscription?.workflow_oid
                        }
                        onChange={(_, value: string | null) => {
                            if (value !== null && subscription !== null) {
                                setSubscription({
                                    ...subscription,
                                    workflow_oid: value,
                                });
                            }
                        }}
                        fullWidth
                    />
                    <LocalizationProvider
                        dateAdapter={AdapterDayjs}
                        adapterLocale="de"
                    >
                        <DateTimePicker
                            label="not before"
                            value={
                                subscription?.start
                                    ? dayjs(subscription.start)
                                    : null
                            }
                            timezone="UTC"
                            slotProps={{
                                textField: { fullWidth: true },
                            }}
                            onChange={(newValue: Dayjs | null) => {
                                if (subscription !== null) {
                                    setSubscription({
                                        ...subscription,
                                        start:
                                            newValue === null
                                                ? null
                                                : newValue?.toISOString(),
                                    });
                                }
                            }}
                        />
                        <DateTimePicker
                            label="not after"
                            value={
                                subscription?.end
                                    ? dayjs(subscription.end)
                                    : null
                            }
                            timezone="UTC"
                            slotProps={{
                                textField: { fullWidth: true },
                            }}
                            onChange={(newValue: Dayjs | null) => {
                                if (subscription !== null) {
                                    setSubscription({
                                        ...subscription,
                                        end:
                                            newValue === null
                                                ? null
                                                : newValue?.toISOString(),
                                    });
                                }
                            }}
                        />
                    </LocalizationProvider>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setSubscription(null)}>Cancel</Button>
                <Button
                    variant="contained"
                    color="primary"
                    disabled={saving}
                    onClick={submit}
                >
                    {subscription?._id === null ? "Add" : "Edit"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

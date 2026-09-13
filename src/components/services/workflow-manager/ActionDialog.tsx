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
import { WorkflowAction } from "../../../interfaces/WorkflowAction.ts";
import Person from "../../../interfaces/Person.ts";
import verifyWorkflowAction from "../../../api/workflow-manager/verifyWorkflowAction.ts";
import { stripId } from "../../../api/workflow-manager/WorkflowPayload.ts";

function recipientToString(recipient: "PI" | "PC" | Person | string): string {
    if (typeof recipient === "string") {
        return recipient;
    }
    return recipient._id ?? "";
}

export default function ActionDialog({
    action,
    isNew,
    setAction,
    onSave,
}: {
    action: WorkflowAction | null;
    isNew: boolean;
    setAction: (action: WorkflowAction | null) => void;
    onSave: (action: WorkflowAction) => void;
}): React.ReactElement {
    const [validating, setValidating] = React.useState<boolean>(false);
    const [error, setError] = React.useState<string | null>(null);

    // Raw JSON text for the event_trigger payload field - kept separate
    // since the underlying value is an object, not a string, and we don't
    // want to force valid JSON on every keystroke.
    const [payloadText, setPayloadText] = React.useState<string>("");
    const wasOpen = React.useRef<boolean>(false);

    React.useEffect(() => {
        const isOpen: boolean = action !== null;
        if (isOpen && !wasOpen.current) {
            setPayloadText(
                action !== null &&
                    action.type === "event_trigger" &&
                    action.payload !== null
                    ? JSON.stringify(action.payload, null, 2)
                    : ""
            );
        }
        wasOpen.current = isOpen;
    }, [action]);

    function close() {
        setAction(null);
        setError(null);
    }

    async function submit() {
        if (action === null) {
            return;
        }

        let finalAction: WorkflowAction = action;

        if (action.type === "event_trigger") {
            let payload: { [key: string]: unknown } | null = null;
            if (payloadText.trim().length > 0) {
                let parsed: unknown;
                try {
                    parsed = JSON.parse(payloadText);
                } catch {
                    setError("Payload must be valid JSON.");
                    return;
                }
                if (
                    typeof parsed !== "object" ||
                    parsed === null ||
                    Array.isArray(parsed)
                ) {
                    setError("Payload must be a JSON object.");
                    return;
                }
                payload = parsed as { [key: string]: unknown };
            }
            finalAction = { ...action, payload };
        }

        setValidating(true);
        const validationError: string | null = await verifyWorkflowAction(
            stripId(finalAction)
        );
        setValidating(false);

        if (validationError !== null) {
            setError(validationError);
            return;
        }

        setError(null);
        onSave(finalAction);
        setAction(null);
    }

    return (
        <Dialog fullWidth maxWidth="sm" open={action !== null} onClose={close}>
            <DialogTitle>{isNew ? "Add" : "Edit"} action</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    {error !== null && (
                        <Alert severity="error" onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}
                    <FormControl fullWidth>
                        <InputLabel>Action type</InputLabel>
                        <Select
                            label="Action type"
                            value={action?.type ?? "send_email"}
                            onChange={(event) => {
                                if (action === null) {
                                    return;
                                }
                                const type = event.target.value as
                                    "send_email" | "event_trigger";
                                setAction(
                                    type === "send_email"
                                        ? {
                                              id: action.id,
                                              type: "send_email",
                                              recipient: "",
                                              subject: "",
                                              content: "",
                                              cta_button_text: null,
                                              cta_button_url: null,
                                          }
                                        : {
                                              id: action.id,
                                              type: "event_trigger",
                                              event_name: "",
                                              payload: null,
                                          }
                                );
                                setPayloadText("");
                            }}
                        >
                            <MenuItem value="send_email">Send email</MenuItem>
                            <MenuItem value="event_trigger">
                                Trigger event
                            </MenuItem>
                        </Select>
                    </FormControl>
                    {action?.type === "send_email" && (
                        <>
                            <TextField
                                label="Recipient"
                                value={recipientToString(action.recipient)}
                                fullWidth
                                helperText='"PI", "PC", a Person ID, or an email address'
                                onChange={(event) => {
                                    setAction({
                                        ...action,
                                        recipient: event.currentTarget.value,
                                    });
                                }}
                            />
                            <TextField
                                label="Subject"
                                value={action.subject}
                                fullWidth
                                onChange={(event) => {
                                    setAction({
                                        ...action,
                                        subject: event.currentTarget.value,
                                    });
                                }}
                            />
                            <TextField
                                label="Content"
                                value={action.content}
                                multiline
                                minRows={4}
                                fullWidth
                                onChange={(event) => {
                                    setAction({
                                        ...action,
                                        content: event.currentTarget.value,
                                    });
                                }}
                            />
                            <TextField
                                label="CTA button text"
                                value={action.cta_button_text ?? ""}
                                fullWidth
                                onChange={(event) => {
                                    setAction({
                                        ...action,
                                        cta_button_text:
                                            event.currentTarget.value.length ===
                                            0
                                                ? null
                                                : event.currentTarget.value,
                                    });
                                }}
                            />
                            <TextField
                                label="CTA button URL"
                                value={action.cta_button_url ?? ""}
                                fullWidth
                                onChange={(event) => {
                                    setAction({
                                        ...action,
                                        cta_button_url:
                                            event.currentTarget.value.length ===
                                            0
                                                ? null
                                                : event.currentTarget.value,
                                    });
                                }}
                            />
                        </>
                    )}
                    {action?.type === "event_trigger" && (
                        <>
                            <TextField
                                label="Event name"
                                value={action.event_name}
                                fullWidth
                                onChange={(event) => {
                                    setAction({
                                        ...action,
                                        event_name: event.currentTarget.value,
                                    });
                                }}
                            />
                            <TextField
                                label="Payload (JSON, optional)"
                                value={payloadText}
                                multiline
                                minRows={3}
                                fullWidth
                                sx={{
                                    "& textarea": { fontFamily: "monospace" },
                                }}
                                helperText='e.g. { "key": "value" }'
                                onChange={(event) =>
                                    setPayloadText(event.currentTarget.value)
                                }
                            />
                        </>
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

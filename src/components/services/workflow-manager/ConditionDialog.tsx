import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Popover,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import React from "react";
import WorkflowCondition from "../../../interfaces/WorkflowCondition.ts";
import verifyWorkflowCondition from "../../../api/workflow-manager/verifyWorkflowCondition.ts";
import { CodeBlock } from "../../CodeBlock.tsx";

const EXAMPLE_CONDITIONS: { description: string; expression: string }[] = [
    {
        description: "Project ends within the next 30 days",
        expression: "project.end <= now + timedelta(days=30)",
    },
    {
        description: 'Project is currently in the "gpu" state',
        expression: '"gpu" in current_states',
    },
    {
        description: "Storage quota is at least 90% used",
        expression:
            'get_usage_total(resource_id="otus_temp_storage") >= 0.9 * ' +
            'get_item(project.granted_resources, {"resource_id": "otus_temp_storage"}).value',
    },
    {
        description: "No jobs have been submitted in the last 28 days",
        expression:
            "len(get_jobs(submitted_after=now - timedelta(days=28))) == 0",
    },
];

function ConditionHelpButton(): React.ReactElement {
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);

    return (
        <>
            <Button
                size="small"
                startIcon={<HelpOutlineIcon fontSize="small" />}
                onClick={(event) => setAnchorEl(event.currentTarget)}
                sx={{ textTransform: "none" }}
            >
                Syntax help &amp; examples
            </Button>
            <Popover
                open={anchorEl !== null}
                anchorEl={anchorEl}
                onClose={() => setAnchorEl(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
            >
                <Stack spacing={1.5} sx={{ p: 2, maxWidth: 480 }}>
                    <Box>
                        <Typography variant="subtitle2" gutterBottom>
                            Available
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            A Python-like expression evaluating to true or
                            false. Available: all Project attributes,{" "}
                            <code>current_states</code> (the project&apos;s
                            current states), <code>now</code> (current
                            datetime), <code>min()</code>, <code>max()</code>,{" "}
                            <code>len()</code>, <code>in</code>, datetime
                            arithmetic with <code>timedelta</code> (e.g.{" "}
                            <code>now - timedelta(days=30)</code>), regex
                            matching, <code>get_item(array, keys)</code>,{" "}
                            <code>get_jobs(...)</code>,{" "}
                            <code>get_usage_total(resource_id)</code>,{" "}
                            <code>get_usage_current_phase(resource_id)</code>,{" "}
                            <code>get_used_contingent_total(resource_id)</code>{" "}
                            and{" "}
                            <code>
                                get_used_contingent_current_phase(resource_id)
                            </code>
                            .
                        </Typography>
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" gutterBottom>
                            Examples
                        </Typography>
                        <Stack spacing={1.5}>
                            {EXAMPLE_CONDITIONS.map((example, index) => (
                                <Box key={index}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                    >
                                        {example.description}
                                    </Typography>
                                    <CodeBlock
                                        code={example.expression}
                                        language="python"
                                    />
                                </Box>
                            ))}
                        </Stack>
                    </Box>
                </Stack>
            </Popover>
        </>
    );
}

export default function ConditionDialog({
    condition,
    isNew,
    setCondition,
    onSave,
}: {
    condition: WorkflowCondition | null;
    isNew: boolean;
    setCondition: (condition: WorkflowCondition | null) => void;
    onSave: (condition: WorkflowCondition) => void;
}): React.ReactElement {
    const [validating, setValidating] = React.useState<boolean>(false);
    const [error, setError] = React.useState<string | null>(null);

    function close() {
        setCondition(null);
        setError(null);
    }

    async function submit() {
        if (condition === null) {
            return;
        }

        setValidating(true);
        const validationError: string | null =
            await verifyWorkflowCondition(condition);
        setValidating(false);

        if (validationError !== null) {
            setError(validationError);
            return;
        }

        setError(null);
        onSave(condition);
        setCondition(null);
    }

    return (
        <Dialog
            fullWidth
            maxWidth="sm"
            open={condition !== null}
            onClose={close}
        >
            <DialogTitle>{isNew ? "Add" : "Edit"} condition</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 2 }}>
                    {error !== null && (
                        <Alert severity="error" onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    )}
                    <Box>
                        <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                        >
                            <Typography variant="subtitle2">
                                Expression
                            </Typography>
                            <ConditionHelpButton />
                        </Stack>
                        <TextField
                            value={condition?.expression ?? ""}
                            multiline
                            minRows={3}
                            fullWidth
                            sx={{ "& textarea": { fontFamily: "monospace" } }}
                            onChange={(event) => {
                                if (condition !== null) {
                                    setCondition({
                                        ...condition,
                                        expression: event.currentTarget.value,
                                    });
                                }
                            }}
                        />
                    </Box>
                    {condition !== null && condition.expression.length > 0 && (
                        <CodeBlock
                            code={condition.expression}
                            language="python"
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

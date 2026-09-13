import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import React from "react";
import editWorkflow from "./editWorkflow.ts";
import Workflow from "../../../interfaces/Workflow.ts";
import { WorkflowTrigger } from "../../../interfaces/WorkflowTrigger.ts";
import WorkflowCondition from "../../../interfaces/WorkflowCondition.ts";
import { WorkflowAction } from "../../../interfaces/WorkflowAction.ts";
import verifyWorkflow from "../../../api/workflow-manager/verifyWorkflow.ts";
import { toWorkflowPayload } from "../../../api/workflow-manager/WorkflowPayload.ts";
import { cronExpressionToHumanReadable } from "../../../utils/cronExpressionToHumanReadable.ts";
import personFullName from "../../../utils/personFullName.ts";
import TriggerDialog from "./TriggerDialog.tsx";
import ConditionDialog from "./ConditionDialog.tsx";
import ActionDialog from "./ActionDialog.tsx";
import { CodeBlock } from "../../CodeBlock.tsx";

const DEFAULT_COOLDOWN = 60;

function formatTrigger(trigger: WorkflowTrigger): string {
    if (trigger.type === "time") {
        return (
            cronExpressionToHumanReadable(trigger.cron_schedule_expression) ||
            trigger.cron_schedule_expression
        );
    }
    return trigger.event;
}

function formatAction(action: WorkflowAction): string {
    if (action.type === "event_trigger") {
        return `Trigger event "${action.event_name}"`;
    }
    const recipient: string =
        typeof action.recipient === "string"
            ? action.recipient
            : personFullName(action.recipient);
    return `Send email to ${recipient}: "${action.subject}"`;
}

export default function EditDialog({
    workflow,
    setWorkflow,
    initializeLoading,
    reloadData,
}: {
    workflow: Workflow | null;
    setWorkflow: (workflow: Workflow | null) => void;
    initializeLoading: () => void;
    reloadData: () => void;
}): React.ReactElement {
    const [validating, setValidating] = React.useState<boolean>(false);
    const [error, setError] = React.useState<string | null>(null);

    // The trigger currently being added / edited in the nested trigger dialog
    const [triggerEdit, setTriggerEdit] = React.useState<{
        trigger: WorkflowTrigger;
        index: number | null;
    } | null>(null);

    function close() {
        setWorkflow(null);
        setError(null);
    }

    function setTriggerEditTrigger(trigger: WorkflowTrigger | null) {
        setTriggerEdit(
            trigger === null
                ? null
                : { trigger, index: triggerEdit?.index ?? null }
        );
    }

    function saveTrigger(trigger: WorkflowTrigger) {
        if (workflow === null || triggerEdit === null) {
            return;
        }
        const triggers: WorkflowTrigger[] = [...workflow.triggers];
        if (triggerEdit.index === null) {
            triggers.push(trigger);
        } else {
            triggers[triggerEdit.index] = trigger;
        }
        setWorkflow({ ...workflow, triggers });
    }

    function deleteTrigger(index: number) {
        if (workflow === null) {
            return;
        }
        setWorkflow({
            ...workflow,
            triggers: workflow.triggers.filter((_, i) => i !== index),
        });
    }

    // The condition currently being added / edited in the nested condition dialog
    const [conditionEdit, setConditionEdit] = React.useState<{
        condition: WorkflowCondition;
        index: number | null;
    } | null>(null);

    function setConditionEditCondition(condition: WorkflowCondition | null) {
        setConditionEdit(
            condition === null
                ? null
                : { condition, index: conditionEdit?.index ?? null }
        );
    }

    function saveCondition(condition: WorkflowCondition) {
        if (workflow === null || conditionEdit === null) {
            return;
        }
        const conditions: WorkflowCondition[] = [
            ...(workflow.conditions ?? []),
        ];
        if (conditionEdit.index === null) {
            conditions.push(condition);
        } else {
            conditions[conditionEdit.index] = condition;
        }
        setWorkflow({ ...workflow, conditions });
    }

    function deleteCondition(index: number) {
        if (workflow === null) {
            return;
        }
        const conditions: WorkflowCondition[] = (
            workflow.conditions ?? []
        ).filter((_, i) => i !== index);
        setWorkflow({
            ...workflow,
            conditions: conditions.length === 0 ? null : conditions,
        });
    }

    function toggleConditionLogicalOperation(index: number) {
        if (workflow === null || workflow.conditions === null) {
            return;
        }
        const conditions: WorkflowCondition[] = [...workflow.conditions];
        conditions[index] = {
            ...conditions[index],
            logical_operation:
                conditions[index].logical_operation === "and" ? "or" : "and",
        };
        setWorkflow({ ...workflow, conditions });
    }

    // The action currently being added / edited in the nested action dialog
    const [actionEdit, setActionEdit] = React.useState<{
        action: WorkflowAction;
        index: number | null;
    } | null>(null);

    function setActionEditAction(action: WorkflowAction | null) {
        setActionEdit(
            action === null
                ? null
                : { action, index: actionEdit?.index ?? null }
        );
    }

    function saveAction(action: WorkflowAction) {
        if (workflow === null || actionEdit === null) {
            return;
        }
        const actions: WorkflowAction[] = [...(workflow.actions ?? [])];
        if (actionEdit.index === null) {
            actions.push(action);
        } else {
            actions[actionEdit.index] = action;
        }
        setWorkflow({ ...workflow, actions });
    }

    function deleteAction(index: number) {
        if (workflow === null) {
            return;
        }
        const actions: WorkflowAction[] = (workflow.actions ?? []).filter(
            (_, i) => i !== index
        );
        setWorkflow({
            ...workflow,
            actions: actions.length === 0 ? null : actions,
        });
    }

    async function submit() {
        if (workflow === null) {
            return;
        }

        setValidating(true);
        const validationError: string | null = await verifyWorkflow(
            toWorkflowPayload(workflow)
        );
        setValidating(false);

        if (validationError !== null) {
            setError(validationError);
            return;
        }

        setError(null);
        initializeLoading();
        await editWorkflow(workflow);
        setWorkflow(null);
        reloadData();
    }

    return (
        <>
            <Dialog
                fullWidth
                maxWidth="md"
                open={workflow !== null}
                onClose={close}
            >
                <DialogTitle>
                    {workflow?._id === null ? "Add" : "Edit"} workflow
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        {error !== null && (
                            <Alert
                                severity="error"
                                onClose={() => setError(null)}
                            >
                                {error}
                            </Alert>
                        )}
                        <TextField
                            label="Name"
                            value={workflow?.name ?? ""}
                            fullWidth
                            onChange={(event) => {
                                if (workflow !== null) {
                                    setWorkflow({
                                        ...workflow,
                                        name: event.currentTarget.value,
                                    });
                                }
                            }}
                        />
                        <TextField
                            label="Description"
                            value={workflow?.description ?? ""}
                            multiline
                            minRows={4}
                            fullWidth
                            onChange={(event) => {
                                if (workflow !== null) {
                                    setWorkflow({
                                        ...workflow,
                                        description: event.currentTarget.value,
                                    });
                                }
                            }}
                        />
                        <Autocomplete
                            options={[]}
                            freeSolo
                            multiple
                            value={workflow?.tags ?? []}
                            fullWidth
                            onChange={(_, values) => {
                                if (workflow !== null) {
                                    setWorkflow({
                                        ...workflow,
                                        tags: values as string[],
                                    });
                                }
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Tags"
                                    helperText="Press enter to add a new tag"
                                />
                            )}
                        />
                        <Stack spacing={1}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={(workflow?.cooldown ?? 0) > 0}
                                        onChange={(event) => {
                                            if (workflow !== null) {
                                                setWorkflow({
                                                    ...workflow,
                                                    cooldown: event
                                                        .currentTarget.checked
                                                        ? DEFAULT_COOLDOWN
                                                        : 0,
                                                });
                                            }
                                        }}
                                    />
                                }
                                label="Set cooldown"
                            />
                            {(workflow?.cooldown ?? 0) > 0 && (
                                <TextField
                                    label="Cooldown (seconds)"
                                    type="number"
                                    value={workflow?.cooldown ?? 0}
                                    fullWidth
                                    slotProps={{ htmlInput: { min: 1 } }}
                                    onChange={(event) => {
                                        if (workflow !== null) {
                                            setWorkflow({
                                                ...workflow,
                                                cooldown: Math.max(
                                                    1,
                                                    Number(
                                                        event.currentTarget
                                                            .value
                                                    )
                                                ),
                                            });
                                        }
                                    }}
                                />
                            )}
                        </Stack>
                        <Stack spacing={1}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={workflow?.repetitions !== null}
                                        onChange={(event) => {
                                            if (workflow !== null) {
                                                setWorkflow({
                                                    ...workflow,
                                                    repetitions: event
                                                        .currentTarget.checked
                                                        ? 1
                                                        : null,
                                                });
                                            }
                                        }}
                                    />
                                }
                                label="Set maximum repetitions"
                            />
                            {workflow?.repetitions !== null &&
                                workflow?.repetitions !== undefined && (
                                    <TextField
                                        label="Repetitions"
                                        type="number"
                                        value={workflow.repetitions}
                                        fullWidth
                                        slotProps={{ htmlInput: { min: 1 } }}
                                        helperText={
                                            workflow.repetitions === 1
                                                ? "This workflow will only be executed once per project."
                                                : undefined
                                        }
                                        onChange={(event) => {
                                            if (workflow !== null) {
                                                setWorkflow({
                                                    ...workflow,
                                                    repetitions: Math.max(
                                                        1,
                                                        Number(
                                                            event.currentTarget
                                                                .value
                                                        )
                                                    ),
                                                });
                                            }
                                        }}
                                    />
                                )}
                        </Stack>
                        <Stack spacing={1}>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Typography>Triggers</Typography>
                                <Tooltip title="Add trigger" placement="top">
                                    <Button
                                        size="small"
                                        sx={{
                                            minWidth: "2.25em",
                                            maxWidth: "2.25em",
                                        }}
                                        onClick={() =>
                                            setTriggerEdit({
                                                trigger: {
                                                    type: "time",
                                                    cron_schedule_expression:
                                                        "",
                                                },
                                                index: null,
                                            })
                                        }
                                    >
                                        <AddIcon fontSize="small" />
                                    </Button>
                                </Tooltip>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                                Triggers are combined with OR — the workflow
                                runs when any one of them fires.
                            </Typography>
                            {workflow?.triggers.map(
                                (trigger: WorkflowTrigger, index: number) => (
                                    <Box
                                        key={index}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Typography>
                                            {formatTrigger(trigger)}
                                        </Typography>
                                        <Stack direction="row" spacing={1}>
                                            <Tooltip
                                                title="Edit trigger"
                                                placement="top"
                                            >
                                                <Button
                                                    size="small"
                                                    sx={{
                                                        minWidth: "2.25em",
                                                        maxWidth: "2.25em",
                                                    }}
                                                    onClick={() =>
                                                        setTriggerEdit({
                                                            trigger,
                                                            index,
                                                        })
                                                    }
                                                >
                                                    <EditIcon fontSize="small" />
                                                </Button>
                                            </Tooltip>
                                            <Tooltip
                                                title="Delete trigger"
                                                placement="top"
                                            >
                                                <Button
                                                    size="small"
                                                    sx={{
                                                        minWidth: "2.25em",
                                                        maxWidth: "2.25em",
                                                    }}
                                                    color="error"
                                                    onClick={() =>
                                                        deleteTrigger(index)
                                                    }
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </Button>
                                            </Tooltip>
                                        </Stack>
                                    </Box>
                                )
                            )}
                        </Stack>
                        <Stack spacing={1}>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Typography>Conditions</Typography>
                                <Tooltip title="Add condition" placement="top">
                                    <Button
                                        size="small"
                                        sx={{
                                            minWidth: "2.25em",
                                            maxWidth: "2.25em",
                                        }}
                                        onClick={() =>
                                            setConditionEdit({
                                                condition: {
                                                    expression: "",
                                                    logical_operation: "and",
                                                },
                                                index: null,
                                            })
                                        }
                                    >
                                        <AddIcon fontSize="small" />
                                    </Button>
                                </Tooltip>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                                Conditions are combined using the AND/OR
                                operator shown between them; if none are set,
                                the workflow always runs when triggered.
                            </Typography>
                            {(workflow?.conditions ?? []).map(
                                (
                                    condition: WorkflowCondition,
                                    index: number
                                ) => (
                                    <React.Fragment key={index}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                            }}
                                        >
                                            <Box sx={{ flexGrow: 1, mr: 1 }}>
                                                <CodeBlock
                                                    code={condition.expression}
                                                    language="python"
                                                />
                                            </Box>
                                            <Stack direction="row" spacing={1}>
                                                <Tooltip
                                                    title="Edit condition"
                                                    placement="top"
                                                >
                                                    <Button
                                                        size="small"
                                                        sx={{
                                                            minWidth: "2.25em",
                                                            maxWidth: "2.25em",
                                                        }}
                                                        onClick={() =>
                                                            setConditionEdit({
                                                                condition,
                                                                index,
                                                            })
                                                        }
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </Button>
                                                </Tooltip>
                                                <Tooltip
                                                    title="Delete condition"
                                                    placement="top"
                                                >
                                                    <Button
                                                        size="small"
                                                        sx={{
                                                            minWidth: "2.25em",
                                                            maxWidth: "2.25em",
                                                        }}
                                                        color="error"
                                                        onClick={() =>
                                                            deleteCondition(
                                                                index
                                                            )
                                                        }
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </Button>
                                                </Tooltip>
                                            </Stack>
                                        </Box>
                                        {index <
                                            (workflow?.conditions?.length ??
                                                0) -
                                                1 && (
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() =>
                                                        toggleConditionLogicalOperation(
                                                            index
                                                        )
                                                    }
                                                >
                                                    {condition.logical_operation.toUpperCase()}
                                                </Button>
                                            </Box>
                                        )}
                                    </React.Fragment>
                                )
                            )}
                        </Stack>
                        <Stack spacing={1}>
                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                }}
                            >
                                <Typography>Actions</Typography>
                                <Tooltip title="Add action" placement="top">
                                    <Button
                                        size="small"
                                        sx={{
                                            minWidth: "2.25em",
                                            maxWidth: "2.25em",
                                        }}
                                        onClick={() =>
                                            setActionEdit({
                                                action: {
                                                    type: "send_email",
                                                    recipient: "",
                                                    subject: "",
                                                    content: "",
                                                    cta_button_text: null,
                                                    cta_button_url: null,
                                                },
                                                index: null,
                                            })
                                        }
                                    >
                                        <AddIcon fontSize="small" />
                                    </Button>
                                </Tooltip>
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                                Actions run in order; if one fails, the
                                remaining actions are not executed.
                            </Typography>
                            {(workflow?.actions ?? []).map(
                                (action: WorkflowAction, index: number) => (
                                    <Box
                                        key={index}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Typography>
                                            {formatAction(action)}
                                        </Typography>
                                        <Stack direction="row" spacing={1}>
                                            <Tooltip
                                                title="Edit action"
                                                placement="top"
                                            >
                                                <Button
                                                    size="small"
                                                    sx={{
                                                        minWidth: "2.25em",
                                                        maxWidth: "2.25em",
                                                    }}
                                                    onClick={() =>
                                                        setActionEdit({
                                                            action,
                                                            index,
                                                        })
                                                    }
                                                >
                                                    <EditIcon fontSize="small" />
                                                </Button>
                                            </Tooltip>
                                            <Tooltip
                                                title="Delete action"
                                                placement="top"
                                            >
                                                <Button
                                                    size="small"
                                                    sx={{
                                                        minWidth: "2.25em",
                                                        maxWidth: "2.25em",
                                                    }}
                                                    color="error"
                                                    onClick={() =>
                                                        deleteAction(index)
                                                    }
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </Button>
                                            </Tooltip>
                                        </Stack>
                                    </Box>
                                )
                            )}
                        </Stack>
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
                        {workflow?._id === null ? "Add" : "Save"}
                    </Button>
                </DialogActions>
            </Dialog>
            <TriggerDialog
                trigger={triggerEdit?.trigger ?? null}
                isNew={triggerEdit?.index === null}
                setTrigger={setTriggerEditTrigger}
                onSave={saveTrigger}
            />
            <ConditionDialog
                condition={conditionEdit?.condition ?? null}
                isNew={conditionEdit?.index === null}
                setCondition={setConditionEditCondition}
                onSave={saveCondition}
            />
            <ActionDialog
                action={actionEdit?.action ?? null}
                isNew={actionEdit?.index === null}
                setAction={setActionEditAction}
                onSave={saveAction}
            />
        </>
    );
}

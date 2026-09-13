import React from "react";
import WorkflowSubscription from "../../../../interfaces/WorkflowSubscription.ts";
import {
    Button,
    Skeleton,
    Snackbar,
    Switch,
    TableCell,
    TableRow,
    Tooltip,
} from "@mui/material";
import Workflow from "../../../../interfaces/Workflow.ts";
import WorkflowExecution from "../../../../interfaces/WorkflowExecution.ts";
import timeLeftUntil from "../../../../utils/timeLeftUntil.ts";
import InfoIcon from "@mui/icons-material/Info";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";
import enableWorkflowSubscription from "./enableWorkflowSubscription.ts";
import disableWorkflowSubscription from "./disableWorkflowSubscription.ts";

export default function WorkflowSubscriptionRow({
    workflowSubscription,
    workflow,
    executions,
    allowedToUpdate,
    handleEdit,
    handleDelete,
}: {
    workflowSubscription: WorkflowSubscription;
    workflow: Workflow | null;
    executions: WorkflowExecution[] | null;
    allowedToUpdate: boolean;
    handleEdit: (workflowSubscription: WorkflowSubscription) => void;
    handleDelete: (workflowSubscription: WorkflowSubscription) => void;
}): React.ReactElement {
    const navigate = useNavigate();

    // Current state of the subscription
    const [subscription, setSubscription] =
        React.useState<WorkflowSubscription>(workflowSubscription);

    // Shown if enabling / disabling the subscription fails
    const [toggleError, setToggleError] = React.useState<boolean>(false);

    // Executions for this row's workflow (null while the project-wide list is loading)
    const workflowExecutions: WorkflowExecution[] | null = React.useMemo(() => {
        if (executions === null || workflow === null) {
            return null;
        }
        return executions.filter((e) => e.workflow_oid === workflow._id);
    }, [executions, workflow]);

    const lastExecution: WorkflowExecution | null | false =
        workflowExecutions === null
            ? null
            : workflowExecutions.length === 0
              ? false
              : workflowExecutions.reduce((latest, e) =>
                    new Date(e.executed) > new Date(latest.executed)
                        ? e
                        : latest
                );

    const totalExecutions: number | null =
        workflowExecutions === null ? null : workflowExecutions.length;

    /**
     * Called if subscription gets enabled
     */
    async function handleEnable() {
        setSubscription({ ...subscription, enabled: true });
        let success: boolean;
        try {
            success = await enableWorkflowSubscription(subscription);
        } catch {
            success = false;
        }
        if (!success) {
            setSubscription({ ...subscription, enabled: false });
            setToggleError(true);
        }
    }

    /**
     * Called if subscription gets disabled
     */
    async function handleDisable() {
        setSubscription({ ...subscription, enabled: false });
        let success: boolean;
        try {
            success = await disableWorkflowSubscription(subscription);
        } catch {
            success = false;
        }
        if (!success) {
            setSubscription({ ...subscription, enabled: true });
            setToggleError(true);
        }
    }

    // Format helpers for content of the table
    function formatStart(): string {
        if (subscription.start === null) {
            return "-";
        }
        return new Date(subscription.start).toUTCString();
    }

    function formatEnd(): string {
        if (subscription.end === null) {
            return "-";
        }
        return new Date(subscription.end).toUTCString();
    }

    function formatLastExecution(): string {
        if (lastExecution === null || lastExecution === false) {
            return "-";
        }
        return new Date(lastExecution.executed).toUTCString();
    }

    function formatCurrentCooldown(): string {
        if (
            lastExecution === null ||
            lastExecution === false ||
            workflow === null ||
            workflow.cooldown === 0
        ) {
            return "-";
        }

        const cooldownUntil: number =
            workflow.cooldown * 1000 +
            new Date(lastExecution.executed).getTime();

        if (cooldownUntil - Date.now() <= 0) {
            return "-";
        }

        return timeLeftUntil(new Date(cooldownUntil));
    }

    function formatMaxExecutionsLeft(): string | React.ReactElement {
        if (totalExecutions == null || workflow === null) {
            return "-";
        }

        if (workflow.repetitions === null) {
            return <>&infin;</>;
        } else {
            return Math.max(
                0,
                workflow.repetitions - totalExecutions
            ).toString();
        }
    }

    if (
        workflow === null ||
        lastExecution === null ||
        totalExecutions === null
    ) {
        return (
            <TableRow>
                {[...Array(9).keys()].map((i: number) => (
                    <TableCell key={i}>
                        <Skeleton variant="text" />
                    </TableCell>
                ))}
            </TableRow>
        );
    }

    return (
        <>
            <TableRow>
                <TableCell>
                    {allowedToUpdate ? (
                        <Switch
                            checked={subscription.enabled}
                            onChange={(
                                event: React.ChangeEvent<HTMLInputElement>
                            ) => {
                                if (event.currentTarget.checked) {
                                    handleEnable();
                                } else {
                                    handleDisable();
                                }
                            }}
                        />
                    ) : (
                        <Tooltip
                            title="You don't have the permission to enable or disable workflows"
                            placement="top"
                        >
                            <Switch checked={subscription.enabled} />
                        </Tooltip>
                    )}
                </TableCell>
                <TableCell>{workflow.name}</TableCell>
                <TableCell>{formatStart()}</TableCell>
                <TableCell>{formatEnd()}</TableCell>
                <TableCell>{totalExecutions}</TableCell>
                <TableCell>{formatLastExecution()}</TableCell>
                <TableCell>{formatCurrentCooldown()}</TableCell>
                <TableCell>{formatMaxExecutionsLeft()}</TableCell>
                <TableCell sx={{ whiteSpace: "nowrap" }}>
                    <Button
                        size="small"
                        sx={{
                            minWidth: "2.25em",
                            maxWidth: "2.25em",
                        }}
                        color="info"
                        onClick={() =>
                            navigate(`/WorkflowManager#${workflow._id}`)
                        }
                    >
                        <InfoIcon fontSize="small" />
                    </Button>
                    <Button
                        size="small"
                        sx={{
                            minWidth: "2.25em",
                            maxWidth: "2.25em",
                        }}
                        onClick={() => handleEdit(subscription)}
                    >
                        <EditIcon fontSize="small" />
                    </Button>
                    <Button
                        size="small"
                        sx={{
                            minWidth: "2.25em",
                            maxWidth: "2.25em",
                        }}
                        color="error"
                        onClick={() => handleDelete(subscription)}
                    >
                        <DeleteIcon fontSize="small" />
                    </Button>
                </TableCell>
            </TableRow>
            <Snackbar
                open={toggleError}
                autoHideDuration={4000}
                onClose={() => setToggleError(false)}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                message="Failed to update the workflow subscription. Please try again."
            />
        </>
    );
}

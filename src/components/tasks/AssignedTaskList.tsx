import React from "react";
import { Alert, List, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

import getAssignedTasks from "../../api/getAssignedTasks.ts";
import unassignTask from "../../api/unassignTask.ts";
import AssignedTask from "../../interfaces/AssignedTask.ts";
import LoadingBar from "../LoadingBar.tsx";
import TaskCard from "./TaskCard.tsx";

export default function AssignedTaskList({
    scrollAfter,
}: {
    scrollAfter?: number;
}): React.ReactElement {
    const [tasks, setTasks] = React.useState<AssignedTask[]>([]);
    const [loading, setLoading] = React.useState<boolean>(true);
    const [error, setError] = React.useState<string>("");
    const [busyTaskId, setBusyTaskId] = React.useState<string | null>(null);
    const navigate = useNavigate();

    const loadTasks = React.useCallback(async (): Promise<void> => {
        setLoading(true);
        setError("");
        try {
            const response = await getAssignedTasks();
            setTasks(response.tasks);
        } catch {
            setTasks([]);
            setError("Failed to load assigned tasks. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        void loadTasks();
    }, [loadTasks]);

    const shouldScroll =
        scrollAfter !== undefined && tasks.length > scrollAfter;

    async function unassign(task: AssignedTask): Promise<void> {
        setBusyTaskId(task.id);
        setError("");
        try {
            const success = await unassignTask(task.state_id, task);
            if (!success) {
                setError("Failed to unassign task. Please try again.");
                return;
            }
            await loadTasks();
        } catch {
            setError("Failed to unassign task. Please try again.");
        } finally {
            setBusyTaskId(null);
        }
    }

    if (loading) {
        return <LoadingBar />;
    }

    return (
        <List
            sx={
                shouldScroll
                    ? { maxHeight: 300, overflowY: "auto" }
                    : undefined
            }
        >
            {error.length > 0 ? <Alert severity="error">{error}</Alert> : null}
            {error.length === 0 && tasks.length === 0 ? (
                <Typography
                    sx={{ fontStyle: "italic", textAlign: "center" }}
                >
                    no assigned tasks
                </Typography>
            ) : null}
            {tasks.map((task) => (
                <TaskCard
                    key={`${task.state_id}-${task.project_id}-${task.id}`}
                    task={task}
                    busy={busyTaskId === task.id}
                    onPrimaryAction={() =>
                        navigate(
                            `/${task.state_id}/${task.project_id}/${task.id}`
                        )
                    }
                    onUnassign={() => void unassign(task)}
                />
            ))}
        </List>
    );
}
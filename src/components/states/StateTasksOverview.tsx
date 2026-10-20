// React imports
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Slide from "@mui/material/Slide";

// MUI imports
import {
    Alert,
    Divider,
    List,
    Snackbar,
} from "@mui/material";

// Custom imports
import getTasks from "../../api/getTasks.ts";
import AuthContext, { AuthContextData } from "../../contexts/AuthContext.ts";
import assignTask from "../../api/assignTask.ts";
import unassignTask from "../../api/unassignTask.ts";
import DynamicFormElement from "../../dynamic-forms/interfaces/DynamicFormElement.ts";
import LoadingBar from "../LoadingBar.tsx";
import TaskCard, { TaskCardData } from "../tasks/TaskCard.tsx";

export interface Task extends TaskCardData {
    form: DynamicFormElement | null;
    created: string | null;
    due: string | null;
}

/**
 * Component to display a list of tasks for a certain state.
 *
 * @param stateId {string} - The id of the state of which the tasks should be displayed
 *
 * @return {React.ReactElement} - The created drawer component
 */
export default function StateTasksOverview({
    stateId,
}: {
    stateId: string;
}): React.ReactElement {
    const [tasks, updateTasks] = React.useState<Task[]>([]);
    const [loading, updateLoading] = React.useState<boolean>(true);
    const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
    const [assignmentError, setAssignmentError] = React.useState<string | null>(
        null
    );

    const authContextData: AuthContextData | null =
        React.useContext(AuthContext);

    const location = useLocation();
    const navigate = useNavigate();

    function handleClick(task: Task) {
        if (task.assignee === null) {
            setSelectedTask(task);
            assignTask(stateId, task).then((statusCode: number) => {
                if (statusCode === 200) {
                    getTasks(stateId).then((tasks: Task[]) => {
                        updateTasks(tasks);
                        setSelectedTask(null);
                    });
                } else {
                    getTasks(stateId).then((tasks: Task[]) => {
                        updateTasks(tasks);
                        setSelectedTask(null);
                        setAssignmentError(
                            statusCode === 409
                                ? "This task has already been assigned."
                                : "Unable to assign task."
                        );
                    });
                }
            });
        } else if (task.assignee === authContextData?.username) {
            navigate("/" + stateId + "/" + task.project_id + "/" + task.id);
        }
    }

    function unassign(task: Task) {
        if (task.assignee === authContextData?.username) {
            setSelectedTask(task);
            unassignTask(stateId, task).then((success: boolean) => {
                if (success) {
                    getTasks(stateId).then((tasks: Task[]) => {
                        updateTasks(tasks);
                        setSelectedTask(null);
                    });
                } else {
                    setSelectedTask(null);
                }
            });
        }
    }

    React.useEffect(() => {
        updateLoading(true);
        getTasks(stateId).then((tasks: Task[]) => {
            updateTasks(tasks);
            updateLoading(false);
        });
    }, [stateId]);

    if (loading) {
        return <LoadingBar />;
    }

    return (
        <List>
            <Snackbar
                open={assignmentError !== null}
                autoHideDuration={6000}
                onClose={() => setAssignmentError(null)}
                slots={{
                    transition: Slide
                }}
                slotProps= {{
                    transition: {
                        direction: "up"
                    },
                }}
            >
                <Alert
                    severity="error"
                    onClose={() => setAssignmentError(null)}
                >
                    {assignmentError}
                </Alert>
            </Snackbar>
            {tasks.length > 0 ? "" : <i>no tasks available</i>}
            {tasks
                .filter((t) => t.project_id === location.hash.replace("#", ""))
                .map((task) => (
                    <TaskCard
                        key={`${task.project_id}-${task.id}`}
                        task={task}
                        busy={
                            selectedTask?.id === task.id &&
                            selectedTask?.project_id === task.project_id
                        }
                        onPrimaryAction={() => handleClick(task)}
                        onUnassign={() => unassign(task)}
                    />
                ))}
            <Divider
                sx={{
                    my: 3,
                    display:
                        tasks.filter(
                            (t) =>
                                t.project_id === location.hash.replace("#", "")
                        ).length === 0
                            ? "none"
                            : undefined,
                }}
            />
            {tasks
                .filter((t) => t.project_id !== location.hash.replace("#", ""))
                .map((task) => (
                    <TaskCard
                        key={`${task.project_id}-${task.id}`}
                        task={task}
                        busy={
                            selectedTask?.id === task.id &&
                            selectedTask?.project_id === task.project_id
                        }
                        onPrimaryAction={() => handleClick(task)}
                        onUnassign={() => unassign(task)}
                    />
                ))}
        </List>
    );
}

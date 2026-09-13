import React from "react";
import WorkflowCard from "./WorkflowCard.tsx";
import Workflow from "../../../interfaces/Workflow.ts";
import WorkflowSearch from "./WorkflowSearch.tsx";
import { Box, Button, Skeleton, Stack } from "@mui/material";
import DeleteDialog from "./DeleteDialog.tsx";
import EditDialog from "./EditDialog.tsx";
import AddIcon from "@mui/icons-material/Add";
import getWorkflows from "../../../api/workflow-manager/getWorkflows.ts";

export default function WorkflowManager(): React.ReactElement {
    const [workflows, setWorkflows] = React.useState<Workflow[] | null>(null);
    const [searchParams, setSearchParams] = React.useState<{
        search: string;
        filters: {
            [key: string]: (boolean | string | number)[];
        };
    }>({ search: "", filters: {} });

    // Save workflows for editing / deleting
    const [workflowToEdit, setWorkflowToEdit] = React.useState<Workflow | null>(
        null
    );
    const [workflowToDelete, setWorkflowToDelete] =
        React.useState<Workflow | null>(null);

    function filterWorkflows(workflow: Workflow): boolean {
        if (
            searchParams.search.trim().length === 0 &&
            Object.keys(searchParams.filters).length === 0
        ) {
            return true;
        }
        if ("tags" in searchParams.filters) {
            if (
                !searchParams.filters["tags"].some((tag) =>
                    workflow.tags.includes(tag as string)
                )
            ) {
                return false;
            }
        }
        return (
            (workflow._id !== null &&
                workflow._id.toLowerCase().includes(searchParams.search)) ||
            workflow.name.toLowerCase().includes(searchParams.search) ||
            workflow.description.toLowerCase().includes(searchParams.search)
        );
    }

    function addWorkflow() {
        setWorkflowToEdit({
            _id: null,
            name: "",
            description: "",
            tags: [],
            triggers: [],
            conditions: null,
            actions: null,
            cooldown: 0,
            repetitions: null,
        });
    }

    const fetchWorkflows = React.useCallback(() => {
        setWorkflows(null);
        getWorkflows().then(setWorkflows);
    }, []);

    React.useEffect(() => {
        fetchWorkflows();
    }, [fetchWorkflows]);

    const availableTags: string[] = React.useMemo(
        () =>
            workflows === null
                ? []
                : Array.from(new Set(workflows.flatMap((w) => w.tags))),
        [workflows]
    );

    return (
        <>
            <WorkflowSearch
                availableTags={availableTags}
                handleSearch={(
                    search: string,
                    filters: {
                        [key: string]: (boolean | string | number)[];
                    }
                ) => {
                    setSearchParams({
                        search: search.toLowerCase(),
                        filters: filters,
                    });
                }}
            />
            <Box sx={{ display: "flex", justifyContent: "end", mt: 2 }}>
                <Button variant="contained" onClick={addWorkflow}>
                    <AddIcon sx={{ mr: 0.5 }} />
                    Add workflow
                </Button>
            </Box>
            <Stack sx={{ mt: 2 }} spacing={2}>
                {workflows === null ? (
                    <>
                        <Skeleton variant="rectangular" height={200} />
                        <Skeleton variant="rectangular" height={200} />
                        <Skeleton variant="rectangular" height={200} />
                    </>
                ) : (
                    <>
                        {workflows
                            .filter(filterWorkflows)
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((workflow: Workflow) => (
                                <WorkflowCard
                                    workflow={workflow}
                                    handleDelete={() =>
                                        setWorkflowToDelete(workflow)
                                    }
                                    handleEdit={() =>
                                        setWorkflowToEdit(workflow)
                                    }
                                    key={workflow._id}
                                />
                            ))}
                    </>
                )}
            </Stack>
            <DeleteDialog
                workflowToDelete={workflowToDelete}
                setWorkflowToDelete={setWorkflowToDelete}
                initializeLoading={() => setWorkflows(null)}
                reloadData={fetchWorkflows}
            />
            <EditDialog
                workflow={workflowToEdit}
                setWorkflow={setWorkflowToEdit}
                initializeLoading={() => setWorkflows(null)}
                reloadData={fetchWorkflows}
            />
        </>
    );
}

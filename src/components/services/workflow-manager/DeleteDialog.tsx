import ConfirmDialog from "../../ConfirmDialog.tsx";
import React from "react";
import deleteWorkflow from "./deleteWorkflow.ts";
import Workflow from "../../../interfaces/Workflow.ts";

export default function DeleteDialog({
    workflowToDelete,
    setWorkflowToDelete,
    initializeLoading,
    reloadData,
}: {
    workflowToDelete: Workflow | null;
    setWorkflowToDelete: (workflow: Workflow | null) => void;
    initializeLoading: () => void;
    reloadData: () => void;
}): React.ReactElement {
    return (
        <ConfirmDialog
            open={workflowToDelete !== null}
            title="Delete workflow"
            description={`Are you sure you want to delete the workflow ${workflowToDelete?.name ?? ""}? This will cause the deletion of all related workflow subscriptions. This action cannot be undone.`}
            actionLabel="Delete"
            onClose={() => setWorkflowToDelete(null)}
            onConfirm={async () => {
                initializeLoading();
                await deleteWorkflow(workflowToDelete);
                setWorkflowToDelete(null);
                reloadData();
            }}
        />
    );
}

import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
} from "@mui/material";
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
        <Dialog
            open={workflowToDelete !== null}
            onClose={() => setWorkflowToDelete(null)}
        >
            <DialogTitle>Delete workflow</DialogTitle>
            <DialogContent>
                Are you sure you want to delete the workflow{" "}
                {workflowToDelete?.name}? This will cause the deletion of all
                related workflow subscriptions. This action cannot be undone.
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setWorkflowToDelete(null)}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="error"
                    onClick={async () => {
                        initializeLoading();
                        await deleteWorkflow(workflowToDelete);
                        setWorkflowToDelete(null);
                        reloadData();
                    }}
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
}

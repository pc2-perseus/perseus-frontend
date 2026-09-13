import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
} from "@mui/material";
import React from "react";
import deleteWorkflowSubscription from "./deleteWorkflowSubscription.ts";
import WorkflowSubscription from "../../../../interfaces/WorkflowSubscription.ts";

export default function DeleteDialog({
    subscriptionToDelete,
    setSubscriptionToDelete,
    initializeLoading,
    reloadData,
}: {
    subscriptionToDelete: WorkflowSubscription | null;
    setSubscriptionToDelete: (
        workflowSubscription: WorkflowSubscription | null
    ) => void;
    initializeLoading: () => void;
    reloadData: () => void;
}): React.ReactElement {
    return (
        <Dialog
            open={subscriptionToDelete !== null}
            onClose={() => setSubscriptionToDelete(null)}
        >
            <DialogTitle>Delete subscription</DialogTitle>
            <DialogContent>
                Are you sure you want to delete this workflow subscription?
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setSubscriptionToDelete(null)}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="error"
                    onClick={async () => {
                        initializeLoading();
                        await deleteWorkflowSubscription(subscriptionToDelete);
                        setSubscriptionToDelete(null);
                        reloadData();
                    }}
                >
                    Delete
                </Button>
            </DialogActions>
        </Dialog>
    );
}

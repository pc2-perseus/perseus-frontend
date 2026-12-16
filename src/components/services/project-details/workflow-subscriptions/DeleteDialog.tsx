import ConfirmDialog from "../../../ConfirmDialog.tsx";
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
        <ConfirmDialog
            open={subscriptionToDelete !== null}
            title="Delete subscription"
            description="Are you sure you want to delete this workflow subscription?"
            actionLabel="Delete"
            onClose={() => setSubscriptionToDelete(null)}
            onConfirm={async () => {
                initializeLoading();
                await deleteWorkflowSubscription(subscriptionToDelete);
                setSubscriptionToDelete(null);
                reloadData();
            }}
        />
    );
}

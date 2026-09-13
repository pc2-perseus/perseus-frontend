import WorkflowSubscription from "../../../../interfaces/WorkflowSubscription.ts";
import apiDeleteWorkflowSubscription from "../../../../api/workflow-manager/deleteWorkflowSubscription.ts";

export default async function deleteWorkflowSubscription(
    workflowSubscription: WorkflowSubscription | null
): Promise<boolean> {
    if (workflowSubscription === null || workflowSubscription._id === null) {
        return false;
    }
    return apiDeleteWorkflowSubscription(workflowSubscription._id);
}

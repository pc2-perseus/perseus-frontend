import WorkflowSubscription from "../../../../interfaces/WorkflowSubscription.ts";
import updateWorkflowSubscription from "../../../../api/workflow-manager/updateWorkflowSubscription.ts";
import { toWorkflowSubscriptionPayload } from "../../../../api/workflow-manager/WorkflowSubscriptionPayload.ts";

export default async function disableWorkflowSubscription(
    workflowSubscription: WorkflowSubscription | null
): Promise<boolean> {
    if (workflowSubscription === null || workflowSubscription._id === null) {
        return false;
    }
    return updateWorkflowSubscription(workflowSubscription._id, {
        ...toWorkflowSubscriptionPayload(workflowSubscription),
        enabled: false,
    });
}

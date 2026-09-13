import WorkflowSubscription from "../../../../interfaces/WorkflowSubscription.ts";
import createWorkflowSubscription from "../../../../api/workflow-manager/createWorkflowSubscription.ts";
import updateWorkflowSubscription from "../../../../api/workflow-manager/updateWorkflowSubscription.ts";
import { toWorkflowSubscriptionPayload } from "../../../../api/workflow-manager/WorkflowSubscriptionPayload.ts";

export default async function editWorkflowSubscription(
    workflowSubscription: WorkflowSubscription | null
): Promise<boolean> {
    if (workflowSubscription === null) {
        return false;
    }

    // Please note - this function will be called for both adding and updating a workflow subscription
    return workflowSubscription._id === null
        ? createWorkflowSubscription(
              toWorkflowSubscriptionPayload(workflowSubscription)
          )
        : updateWorkflowSubscription(
              workflowSubscription._id,
              toWorkflowSubscriptionPayload(workflowSubscription)
          );
}

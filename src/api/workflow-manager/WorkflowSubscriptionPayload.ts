import WorkflowSubscription from "../../interfaces/WorkflowSubscription.ts";

export interface WorkflowSubscriptionPayload {
    project_oid: string;
    workflow_oid: string;
    enabled: boolean;
    start: string | null;
    end: string | null;
}

/**
 * Builds the request payload for the create / update subscription endpoints by
 * stripping response-only fields (`_id`, `number_of_executions`) which the
 * backend doesn't accept in the body.
 */
export function toWorkflowSubscriptionPayload(
    subscription: WorkflowSubscription
): WorkflowSubscriptionPayload {
    return {
        project_oid: subscription.project_oid,
        workflow_oid: subscription.workflow_oid,
        enabled: subscription.enabled,
        start: subscription.start,
        end: subscription.end,
    };
}

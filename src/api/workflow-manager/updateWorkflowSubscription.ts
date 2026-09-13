import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import { WorkflowSubscriptionPayload } from "./WorkflowSubscriptionPayload.ts";

export default async function updateWorkflowSubscription(
    subscriptionOid: string,
    payload: WorkflowSubscriptionPayload
): Promise<boolean> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.POST,
        "/service/WorkflowManager/subscriptions/" +
            encodeURIComponent(subscriptionOid),
        payload
    );

    return call.statusCode === 200;
}

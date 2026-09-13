import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";

export default async function deleteWorkflowSubscription(
    subscriptionOid: string
): Promise<boolean> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.DELETE,
        "/service/WorkflowManager/subscriptions?subscription_oid=" +
            encodeURIComponent(subscriptionOid)
    );

    return call.statusCode === 200;
}

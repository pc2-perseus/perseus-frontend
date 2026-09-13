import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import WorkflowSubscription from "../../interfaces/WorkflowSubscription.ts";

export default async function getWorkflowSubscriptions(
    projectOid: string,
    page: number,
    pageSize: number
): Promise<WorkflowSubscription[]> {
    const call: APIResponse<{ subscriptions: WorkflowSubscription[] }> =
        await makeAPICall<{ subscriptions: WorkflowSubscription[] }>(
            HTTPMethod.GET,
            "/service/WorkflowManager/subscriptions?project_oid=" +
                encodeURIComponent(projectOid) +
                "&page_size=" +
                pageSize +
                "&page_number=" +
                (page + 1)
        );

    return call.statusCode === 200 && call.value !== null
        ? call.value.subscriptions
        : [];
}

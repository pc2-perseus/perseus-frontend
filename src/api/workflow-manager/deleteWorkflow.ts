import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";

export default async function deleteWorkflow(
    workflowOid: string
): Promise<boolean> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.DELETE,
        "/service/WorkflowManager/workflows?workflow_oid=" +
            encodeURIComponent(workflowOid)
    );

    return call.statusCode === 200;
}

import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import { WorkflowPayload } from "./WorkflowPayload.ts";

export default async function createWorkflow(
    payload: WorkflowPayload
): Promise<boolean> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.POST,
        "/service/WorkflowManager/workflows",
        payload
    );

    return call.statusCode === 200;
}

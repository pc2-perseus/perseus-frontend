import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import { WorkflowPayload } from "./WorkflowPayload.ts";
import { formatValidationError } from "./HTTPValidationError.ts";

/**
 * Verifies a workflow payload against the backend. Returns null if the
 * workflow is valid, or a human-readable error message otherwise.
 */
export default async function verifyWorkflow(
    payload: WorkflowPayload
): Promise<string | null> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.POST,
        "/service/WorkflowManager/workflows/verify",
        payload
    );

    if (call.statusCode === 200) {
        return null;
    }

    return formatValidationError(
        call.value,
        "PERSEUS core was not able to verify this workflow."
    );
}

import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import { WorkflowAction } from "../../interfaces/WorkflowAction.ts";
import { formatValidationError } from "./HTTPValidationError.ts";

/**
 * Verifies a single action against the backend. Returns null if the action
 * is valid, or a human-readable error message otherwise.
 */
export default async function verifyWorkflowAction(
    action: WorkflowAction
): Promise<string | null> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.POST,
        "/service/WorkflowManager/workflows/actions/verify",
        action
    );

    if (call.statusCode === 200) {
        return null;
    }

    return formatValidationError(
        call.value,
        "PERSEUS core was not able to verify this action."
    );
}

import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import WorkflowCondition from "../../interfaces/WorkflowCondition.ts";
import { formatValidationError } from "./HTTPValidationError.ts";

/**
 * Verifies a single condition against the backend. Returns null if the
 * condition is valid, or a human-readable error message otherwise.
 */
export default async function verifyWorkflowCondition(
    condition: WorkflowCondition
): Promise<string | null> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.POST,
        "/service/WorkflowManager/workflows/conditions/verify",
        condition
    );

    if (call.statusCode === 200) {
        return null;
    }

    return formatValidationError(
        call.value,
        "PERSEUS core was not able to verify this condition."
    );
}

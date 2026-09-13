import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import { WorkflowTrigger } from "../../interfaces/WorkflowTrigger.ts";
import { formatValidationError } from "./HTTPValidationError.ts";

/**
 * Verifies a single trigger against the backend. Returns null if the trigger
 * is valid, or a human-readable error message otherwise.
 */
export default async function verifyWorkflowTrigger(
    trigger: WorkflowTrigger
): Promise<string | null> {
    const call: APIResponse<unknown> = await makeAPICall<unknown>(
        HTTPMethod.POST,
        "/service/WorkflowManager/workflows/triggers/verify",
        trigger
    );

    if (call.statusCode === 200) {
        return null;
    }

    return formatValidationError(
        call.value,
        "PERSEUS core was not able to verify this trigger."
    );
}

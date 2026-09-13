import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import Workflow from "../../interfaces/Workflow.ts";

export default async function getWorkflows(): Promise<Workflow[]> {
    const call: APIResponse<{ workflows: Workflow[] }> = await makeAPICall<{
        workflows: Workflow[];
    }>(HTTPMethod.GET, "/service/WorkflowManager/workflows");

    return call.statusCode === 200 && call.value !== null
        ? call.value.workflows
        : [];
}

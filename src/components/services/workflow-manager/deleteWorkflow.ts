import Workflow from "../../../interfaces/Workflow.ts";
import apiDeleteWorkflow from "../../../api/workflow-manager/deleteWorkflow.ts";

export default async function deleteWorkflow(
    workflow: Workflow | null
): Promise<boolean> {
    if (workflow === null || workflow._id === null) {
        return false;
    }
    return apiDeleteWorkflow(workflow._id);
}

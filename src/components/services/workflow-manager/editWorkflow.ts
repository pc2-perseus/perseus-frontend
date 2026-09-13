import Workflow from "../../../interfaces/Workflow.ts";
import createWorkflow from "../../../api/workflow-manager/createWorkflow.ts";
import updateWorkflow from "../../../api/workflow-manager/updateWorkflow.ts";
import { toWorkflowPayload } from "../../../api/workflow-manager/WorkflowPayload.ts";

export default async function editWorkflow(
    workflow: Workflow | null
): Promise<boolean> {
    if (workflow === null) {
        return false;
    }

    // Please note - this function will be called for both adding and updating a workflow
    return workflow._id === null
        ? createWorkflow(toWorkflowPayload(workflow))
        : updateWorkflow(workflow._id, toWorkflowPayload(workflow));
}

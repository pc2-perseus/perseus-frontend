import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import WorkflowExecution from "../../interfaces/WorkflowExecution.ts";

const PAGE_SIZE = 1000;

/**
 * Fetches all workflow executions for a project. The backend endpoint isn't
 * filterable by workflow and doesn't return a total count, so this loops
 * through pages (using the maximum page size) until a short page is returned.
 */
export default async function getWorkflowExecutions(
    projectOid: string
): Promise<WorkflowExecution[]> {
    const executions: WorkflowExecution[] = [];
    let pageNumber: number = 1;

    for (;;) {
        const call: APIResponse<{ executions: WorkflowExecution[] }> =
            await makeAPICall<{ executions: WorkflowExecution[] }>(
                HTTPMethod.GET,
                "/service/WorkflowManager/executions?project_oid=" +
                    encodeURIComponent(projectOid) +
                    "&page_size=" +
                    PAGE_SIZE +
                    "&page_number=" +
                    pageNumber
            );

        if (call.statusCode !== 200 || call.value === null) {
            break;
        }

        executions.push(...call.value.executions);

        if (call.value.executions.length < PAGE_SIZE) {
            break;
        }
        pageNumber++;
    }

    return executions;
}

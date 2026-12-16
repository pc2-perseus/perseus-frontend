import makeAPICall from "./makeAPICall.ts";
import HTTPMethod from "./HTTPMethod.ts";
import APIResponse from "./APIResponse.ts";
import AssignedTaskListResponse from "../interfaces/AssignedTaskListResponse.ts";

export default async function getAssignedTasks(): Promise<AssignedTaskListResponse> {
    const call: APIResponse<AssignedTaskListResponse> =
        await makeAPICall<AssignedTaskListResponse>(
            HTTPMethod.GET,
            "/tasks/assigned"
        );

    if (call.statusCode !== 200 || call.value === null) {
        throw new Error("Failed to load assigned tasks.");
    }

    return call.value;
}

// Custom imports
import makeAPICall from "./makeAPICall.ts";
import HTTPMethod from "./HTTPMethod.ts";
import APIResponse from "./APIResponse.ts";
import getAPIErrorMessage from "./getAPIErrorMessage.ts";

export interface ProjectCreateRequest {
    title: string;
    abbreviation: string;
    start: string;
    end: string;
    project_type: string;
    call: string;
    state_machine_id?: string | null;
}

export interface ProjectCreateResult {
    success: boolean;
    oid: string | null;
    message: string;
}

export default async function postProjectCreate(
    title: string,
    abbreviation: string,
    start: string,
    end: string,
    type: string,
    project_call: string,
    state_machine_id: string | null = null
): Promise<ProjectCreateResult> {
    const payload: ProjectCreateRequest = {
        title: title,
        abbreviation: abbreviation,
        start: start,
        end: end,
        project_type: type,
        call: project_call,
        ...(state_machine_id !== null ? { state_machine_id } : {}),
    };
    const call: APIResponse<{ oid: string }> = await makeAPICall<{
        oid: string;
    }>(HTTPMethod.POST, "/service/ProjectCreate/create", payload);
    const success: boolean = call.statusCode === 200 && call.value !== null;
    return {
        success: success,
        oid: success && call.value !== null ? call.value.oid : null,
        message: success
            ? ""
            : getAPIErrorMessage(
                  call.value,
                  "The project could not be created."
              ),
    };
}

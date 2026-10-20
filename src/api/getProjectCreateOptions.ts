// Custom imports
import makeAPICall from "./makeAPICall.ts";
import HTTPMethod from "./HTTPMethod.ts";
import APIResponse from "./APIResponse.ts";
import getAPIErrorMessage from "./getAPIErrorMessage.ts";

export interface ProjectCreateOptions {
    types: string[];
    calls: string[];
    state_machines: string[];
}

export interface ProjectCreateOptionsResult extends ProjectCreateOptions {
    message: string;
}

export default async function getProjectCreateOptions(): Promise<ProjectCreateOptionsResult> {
    const call: APIResponse<ProjectCreateOptions> =
        await makeAPICall<ProjectCreateOptions>(
            HTTPMethod.GET,
            "/service/ProjectCreate/options"
        );

    return call.statusCode === 200 && call.value !== null
        ? {
              ...call.value,
              state_machines: call.value.state_machines ?? [],
              message: "",
          }
        : {
              types: [],
              calls: [],
              state_machines: [],
              message: getAPIErrorMessage(
                  call.value,
                  "The project creation options could not be loaded."
              ),
          };
}

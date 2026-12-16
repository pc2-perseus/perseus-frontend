import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import AccountRequest from "../../interfaces/accountRequests/AccountRequest.ts";
import AccountRequestDecision from "../../interfaces/accountRequests/AccountRequestDecision.ts";

export default async function decideAccountRequest(
    requestOid: string,
    decision: AccountRequestDecision
): Promise<APIResponse<AccountRequest>> {
    return makeAPICall<AccountRequest>(
        HTTPMethod.POST,
        `/service/AccountRequests/${encodeURIComponent(requestOid)}/decision`,
        { decision }
    );
}

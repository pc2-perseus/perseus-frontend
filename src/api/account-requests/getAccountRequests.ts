import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import AccountRequestListResponse from "../../interfaces/accountRequests/AccountRequestListResponse.ts";

export default async function getAccountRequests(): Promise<
    APIResponse<AccountRequestListResponse>
> {
    return makeAPICall<AccountRequestListResponse>(
        HTTPMethod.GET,
        "/service/AccountRequests"
    );
}

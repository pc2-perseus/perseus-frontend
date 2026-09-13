import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogRequest from "../../interfaces/serviceCatalog/ServiceCatalogRequest.ts";
import ServiceCatalogRequestDecisionPayload from "../../interfaces/serviceCatalog/ServiceCatalogRequestDecisionPayload.ts";

export default async function decideServiceCatalogRequestHpcCenter(
    requestOid: string,
    payload: ServiceCatalogRequestDecisionPayload
): Promise<ServiceCatalogRequest | null> {
    const call: APIResponse<ServiceCatalogRequest> =
        await makeAPICall<ServiceCatalogRequest>(
            HTTPMethod.POST,
            `/service-catalog/requests/${requestOid}/decision/hpc-center`,
            payload
        );

    return call.statusCode >= 200 &&
        call.statusCode < 300 &&
        call.value !== null
        ? call.value
        : null;
}

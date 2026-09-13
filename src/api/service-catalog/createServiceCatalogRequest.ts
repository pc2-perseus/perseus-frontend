import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogRequest from "../../interfaces/serviceCatalog/ServiceCatalogRequest.ts";
import ServiceCatalogRequestPayload from "../../interfaces/serviceCatalog/ServiceCatalogRequestPayload.ts";

export default async function createServiceCatalogRequest(
    payload: ServiceCatalogRequestPayload
): Promise<ServiceCatalogRequest | null> {
    const call: APIResponse<ServiceCatalogRequest> =
        await makeAPICall<ServiceCatalogRequest>(
            HTTPMethod.POST,
            "/service-catalog/requests",
            payload
        );

    return call.statusCode >= 200 &&
        call.statusCode < 300 &&
        call.value !== null
        ? call.value
        : null;
}

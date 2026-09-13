import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogItem from "../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogItemPayload from "../../interfaces/serviceCatalog/ServiceCatalogItemPayload.ts";

export default async function createServiceCatalogItem(
    payload: ServiceCatalogItemPayload
): Promise<ServiceCatalogItem | null> {
    const call: APIResponse<ServiceCatalogItem> =
        await makeAPICall<ServiceCatalogItem>(
            HTTPMethod.POST,
            "/service-catalog/items",
            payload
        );

    return call.statusCode >= 200 &&
        call.statusCode < 300 &&
        call.value !== null
        ? call.value
        : null;
}

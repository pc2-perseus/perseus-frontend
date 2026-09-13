import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogAvailableItem from "../../interfaces/serviceCatalog/ServiceCatalogAvailableItem.ts";
import ServiceCatalogAvailableItemPayload from "../../interfaces/serviceCatalog/ServiceCatalogAvailableItemPayload.ts";

export default async function createServiceCatalogAvailableItem(
    payload: ServiceCatalogAvailableItemPayload
): Promise<ServiceCatalogAvailableItem | null> {
    const call: APIResponse<ServiceCatalogAvailableItem> =
        await makeAPICall<ServiceCatalogAvailableItem>(
            HTTPMethod.POST,
            "/service-catalog/available",
            payload
        );

    return call.statusCode >= 200 &&
        call.statusCode < 300 &&
        call.value !== null
        ? call.value
        : null;
}

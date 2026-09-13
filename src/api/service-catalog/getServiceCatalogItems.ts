import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogItem from "../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogItemListResponse from "../../interfaces/serviceCatalog/ServiceCatalogItemListResponse.ts";

export default async function getServiceCatalogItems(): Promise<
    ServiceCatalogItem[]
> {
    const call: APIResponse<ServiceCatalogItemListResponse> =
        await makeAPICall<ServiceCatalogItemListResponse>(
            HTTPMethod.GET,
            "/service-catalog/items"
        );

    if (call.statusCode !== 200 || call.value === null) {
        throw new Error("Failed to load service catalog items.");
    }

    return call.value.services;
}

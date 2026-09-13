import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogItem from "../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogItemUpdatePayload from "../../interfaces/serviceCatalog/ServiceCatalogItemUpdatePayload.ts";

export default async function updateServiceCatalogItem(
    itemOid: string,
    payload: ServiceCatalogItemUpdatePayload
): Promise<ServiceCatalogItem | null> {
    console.log("updateServiceCatalogItem", itemOid, payload);
    const call: APIResponse<ServiceCatalogItem> =
        await makeAPICall<ServiceCatalogItem>(
            HTTPMethod.PATCH,
            `/service-catalog/items/${itemOid}`,
            payload
        );

    return call.statusCode >= 200 &&
        call.statusCode < 300 &&
        call.value !== null
        ? call.value
        : null;
}

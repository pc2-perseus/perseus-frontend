import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogAvailableItem from "../../interfaces/serviceCatalog/ServiceCatalogAvailableItem.ts";
import ServiceCatalogAvailableItemListResponse from "../../interfaces/serviceCatalog/ServiceCatalogAvailableItemListResponse.ts";

export default async function getServiceCatalogAvailableItems(
    projectOid?: string | null
): Promise<ServiceCatalogAvailableItem[]> {
    const filters = [
        projectOid !== undefined && projectOid !== null
            ? "project_oid=" + encodeURIComponent(projectOid)
            : null,
    ].filter((value): value is string => value !== null);

    const call: APIResponse<ServiceCatalogAvailableItemListResponse> =
        await makeAPICall<ServiceCatalogAvailableItemListResponse>(
            HTTPMethod.GET,
            "/service-catalog/available" +
                (filters.length > 0 ? "?" + filters.join("&") : "")
        );

    if (call.statusCode !== 200 || call.value === null) {
        throw new Error("Failed to load service catalog availability.");
    }

    return call.value.available;
}

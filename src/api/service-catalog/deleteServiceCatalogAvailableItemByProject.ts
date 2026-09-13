import CONFIG from "../../config.ts";
import HTTPMethod from "../HTTPMethod.ts";

export default async function deleteServiceCatalogAvailableItemByProject(
    projectOid: string,
    serviceCatalogItemOid: string
): Promise<boolean> {
    const filters = [
        "project_oid=" + encodeURIComponent(projectOid),
        "service_catalog_item_oid=" + encodeURIComponent(serviceCatalogItemOid),
    ];

    const call: globalThis.Response = await fetch(
        `${CONFIG.CORE_URL}/service-catalog/available?${filters.join("&")}`,
        {
            method: HTTPMethod.DELETE,
            credentials: "include",
        }
    );

    return call.status >= 200 && call.status < 300;
}

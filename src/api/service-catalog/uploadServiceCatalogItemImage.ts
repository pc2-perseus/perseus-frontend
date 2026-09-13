import CONFIG from "../../config.ts";
import HTTPMethod from "../HTTPMethod.ts";
import ServiceCatalogItem from "../../interfaces/serviceCatalog/ServiceCatalogItem.ts";

export default async function uploadServiceCatalogItemImage(
    itemOid: string,
    file: File
): Promise<ServiceCatalogItem | null> {
    const bodyData = new FormData();
    bodyData.append("file", file);

    const call: globalThis.Response = await fetch(
        `${CONFIG.CORE_URL}/service-catalog/items/${itemOid}/image`,
        {
            method: HTTPMethod.POST,
            body: bodyData,
            credentials: "include",
        }
    );

    if (call.status < 200 || call.status >= 300) {
        return null;
    }

    return (await call.json()) as ServiceCatalogItem;
}

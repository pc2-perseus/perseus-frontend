import CONFIG from "../../config.ts";
import HTTPMethod from "../HTTPMethod.ts";

export default async function deleteServiceCatalogItem(
    itemOid: string
): Promise<boolean> {
    const call: globalThis.Response = await fetch(
        `${CONFIG.CORE_URL}/service-catalog/items/${itemOid}`,
        {
            method: HTTPMethod.DELETE,
            credentials: "include",
        }
    );

    return call.status >= 200 && call.status < 300;
}

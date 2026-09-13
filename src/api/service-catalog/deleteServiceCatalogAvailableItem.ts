import CONFIG from "../../config.ts";
import HTTPMethod from "../HTTPMethod.ts";

export default async function deleteServiceCatalogAvailableItem(
    availableItemOid: string
): Promise<boolean> {
    const call: globalThis.Response = await fetch(
        `${CONFIG.CORE_URL}/service-catalog/available/${availableItemOid}`,
        {
            method: HTTPMethod.DELETE,
            credentials: "include",
        }
    );

    return call.status >= 200 && call.status < 300;
}

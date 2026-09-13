import CONFIG from "../../config.ts";
import HTTPMethod from "../HTTPMethod.ts";

export default async function getServiceCatalogItemImage(
    itemOid: string
): Promise<Blob | null> {
    const call: globalThis.Response = await fetch(
        `${CONFIG.CORE_URL}/service-catalog/items/${itemOid}/image`,
        {
            method: HTTPMethod.GET,
            credentials: "include",
        }
    );

    return call.status === 200 ? await call.blob() : null;
}

import CONFIG from "../config.ts";
import HTTPMethod from "./HTTPMethod.ts";

export default async function postDatabaseItemFile(
    file: File,
    itemId: string,
    tags?: string[]
): Promise<boolean> {
    const bodyData = new FormData();
    bodyData.append("file", file);

    const tagQuery =
        tags === undefined || tags.length === 0
            ? ""
            : "?tags=" + tags.join(",");

    const call: globalThis.Response = await fetch(
        `${CONFIG.CORE_URL}/file/${itemId}${tagQuery}`,
        {
            method: HTTPMethod.POST,
            body: bodyData,
            credentials: "include",
        }
    );

    const response: { response: boolean } = await call.json();
    return call.status == 200 && response.response;
}

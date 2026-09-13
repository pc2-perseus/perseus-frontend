import makeAPICall from "../makeAPICall.ts";
import HTTPMethod from "../HTTPMethod.ts";
import APIResponse from "../APIResponse.ts";
import ServiceCatalogRequest from "../../interfaces/serviceCatalog/ServiceCatalogRequest.ts";
import ServiceCatalogRequestListResponse from "../../interfaces/serviceCatalog/ServiceCatalogRequestListResponse.ts";
import ServiceCatalogRequestState from "../../interfaces/serviceCatalog/ServiceCatalogRequestState.ts";

export default async function getServiceCatalogRequests(
    filters: {
        project_oid?: string | null;
        compute_project_id?: string | null;
        person_oid?: string | null;
        requests_hpc_center?: boolean | null;
        states?: ServiceCatalogRequestState[] | null;
    } = {}
): Promise<ServiceCatalogRequest[]> {
    const queryFilters = [
        filters.project_oid !== undefined && filters.project_oid !== null
            ? "project_oid=" + encodeURIComponent(filters.project_oid)
            : null,
        filters.compute_project_id !== undefined &&
        filters.compute_project_id !== null
            ? "compute_project_id=" +
              encodeURIComponent(filters.compute_project_id)
            : null,
        filters.person_oid !== undefined && filters.person_oid !== null
            ? "person_oid=" + encodeURIComponent(filters.person_oid)
            : null,
        filters.requests_hpc_center !== undefined &&
        filters.requests_hpc_center !== null
            ? "requests_hpc_center=" +
              encodeURIComponent(filters.requests_hpc_center.toString())
            : null,
        ...(filters.states ?? []).map(
            (state) => "states=" + encodeURIComponent(state)
        ),
    ].filter((value): value is string => value !== null);

    const call: APIResponse<ServiceCatalogRequestListResponse> =
        await makeAPICall<ServiceCatalogRequestListResponse>(
            HTTPMethod.GET,
            "/service-catalog/requests" +
                (queryFilters.length > 0 ? "?" + queryFilters.join("&") : "")
        );

    if (call.statusCode !== 200 || call.value === null) {
        throw new Error("Failed to load service catalog requests.");
    }

    return call.value.requests;
}

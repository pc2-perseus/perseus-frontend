import ServiceCatalogRequestState from "./ServiceCatalogRequestState.ts";

export default interface ServiceCatalogRequest {
    _id: string | null;
    project_oid: string;
    compute_project_id: string;
    service_catalog_item_oid: string;
    person_oid: string | null;
    current_states: ServiceCatalogRequestState[];
}

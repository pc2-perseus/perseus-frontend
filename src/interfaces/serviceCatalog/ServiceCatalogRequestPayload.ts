export default interface ServiceCatalogRequestPayload {
    project_oid: string;
    compute_project_id: string;
    service_catalog_item_oid: string;
    person_oid?: string | null;
}

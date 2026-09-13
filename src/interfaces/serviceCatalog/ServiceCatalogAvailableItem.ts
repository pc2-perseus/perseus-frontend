import ServiceCatalogAvailableItemStatus from "./ServiceCatalogAvailableItemStatus.ts";

export type ServiceCatalogEnabledFor = Record<string, string[] | true>;

export default interface ServiceCatalogAvailableItem {
    _id: string | null;
    project_oid: string;
    service_catalog_item_oid: string;
    enabled_for: ServiceCatalogEnabledFor;
    status: ServiceCatalogAvailableItemStatus | null;
}

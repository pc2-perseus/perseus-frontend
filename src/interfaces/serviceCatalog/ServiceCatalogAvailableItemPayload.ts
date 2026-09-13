import ServiceCatalogAvailableItemStatus from "./ServiceCatalogAvailableItemStatus.ts";
import { ServiceCatalogEnabledFor } from "./ServiceCatalogAvailableItem.ts";

export default interface ServiceCatalogAvailableItemPayload {
    project_oid: string;
    service_catalog_item_oid: string;
    enabled_for?: ServiceCatalogEnabledFor;
    status?: ServiceCatalogAvailableItemStatus | null;
}

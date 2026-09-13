export const SERVICE_CATALOG_AVAILABLE_ITEM_STATUSES = [
    "OFFLINE",
    "INITIALIZING",
    "ONLINE",
] as const;

type ServiceCatalogAvailableItemStatus =
    (typeof SERVICE_CATALOG_AVAILABLE_ITEM_STATUSES)[number];

export default ServiceCatalogAvailableItemStatus;

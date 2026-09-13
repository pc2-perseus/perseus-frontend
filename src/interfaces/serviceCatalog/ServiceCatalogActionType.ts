export const SERVICE_CATALOG_ACTION_TYPES = [
    "ENABLE",
    "DISABLE",
    "OPEN",
    "CLUSTER_USAGE",
] as const;

type ServiceCatalogActionType = (typeof SERVICE_CATALOG_ACTION_TYPES)[number];

export default ServiceCatalogActionType;

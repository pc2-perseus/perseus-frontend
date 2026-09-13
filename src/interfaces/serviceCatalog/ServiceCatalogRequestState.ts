export const SERVICE_CATALOG_REQUEST_STATES = [
    "REQUESTED",
    "APPROVED_BY_PI_PC",
    "APPROVED_BY_HPC_CENTER",
    "APPROVED",
    "REJECTED",
] as const;

type ServiceCatalogRequestState =
    (typeof SERVICE_CATALOG_REQUEST_STATES)[number];

export default ServiceCatalogRequestState;

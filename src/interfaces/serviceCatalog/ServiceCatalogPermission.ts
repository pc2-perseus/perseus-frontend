export const SERVICE_CATALOG_PERMISSIONS = ["PI_PC", "HPC_CENTER"] as const;

type ServiceCatalogPermission = (typeof SERVICE_CATALOG_PERMISSIONS)[number];

export default ServiceCatalogPermission;

import ServiceCatalogAction from "./ServiceCatalogAction.ts";
import ServiceCatalogPermission from "./ServiceCatalogPermission.ts";

export type ServiceCatalogPermissionTerms = Partial<
    Record<ServiceCatalogPermission, string>
>;

export default interface ServiceCatalogItem {
    _id: string | null;
    name: string;
    description: string;
    available_actions: ServiceCatalogAction[];
    tags: string[];
    icon: string | null;
    image_url: string | null;
    required_permissions: ServiceCatalogPermission[];
    required_permissions_terms: ServiceCatalogPermissionTerms;
}

import ServiceCatalogAction from "./ServiceCatalogAction.ts";
import { ServiceCatalogPermissionTerms } from "./ServiceCatalogItem.ts";
import ServiceCatalogPermission from "./ServiceCatalogPermission.ts";

export default interface ServiceCatalogItemPayload {
    name: string;
    description: string;
    available_actions?: ServiceCatalogAction[];
    tags?: string[];
    icon?: string | null;
    required_permissions?: ServiceCatalogPermission[];
    required_permissions_terms?: ServiceCatalogPermissionTerms;
}

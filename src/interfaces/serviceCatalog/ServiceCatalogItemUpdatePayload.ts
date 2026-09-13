import ServiceCatalogAction from "./ServiceCatalogAction.ts";
import { ServiceCatalogPermissionTerms } from "./ServiceCatalogItem.ts";
import ServiceCatalogPermission from "./ServiceCatalogPermission.ts";

export default interface ServiceCatalogItemUpdatePayload {
    name?: string | null;
    description?: string | null;
    available_actions?: ServiceCatalogAction[] | null;
    tags?: string[] | null;
    icon?: string | null;
    image_url?: string | null;
    required_permissions?: ServiceCatalogPermission[] | null;
    required_permissions_terms?: ServiceCatalogPermissionTerms | null;
}

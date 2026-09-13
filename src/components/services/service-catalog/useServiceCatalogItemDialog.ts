import React from "react";
import createServiceCatalogItem from "../../../api/service-catalog/createServiceCatalogItem.ts";
import deleteServiceCatalogItem from "../../../api/service-catalog/deleteServiceCatalogItem.ts";
import updateServiceCatalogItem from "../../../api/service-catalog/updateServiceCatalogItem.ts";
import uploadServiceCatalogItemImage from "../../../api/service-catalog/uploadServiceCatalogItemImage.ts";
import ServiceCatalogAction from "../../../interfaces/serviceCatalog/ServiceCatalogAction.ts";
import { SERVICE_CATALOG_ACTION_TYPES } from "../../../interfaces/serviceCatalog/ServiceCatalogActionType.ts";
import ServiceCatalogItem, {
    ServiceCatalogPermissionTerms,
} from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogItemPayload from "../../../interfaces/serviceCatalog/ServiceCatalogItemPayload.ts";
import ServiceCatalogPermission from "../../../interfaces/serviceCatalog/ServiceCatalogPermission.ts";
import { ServiceCatalogItemActionsFormState } from "./ServiceCatalogItemActionsFields.tsx";
import { ServiceCatalogIconType } from "./ServiceCatalogItemIconFields.tsx";

interface ServiceCatalogItemDialogProps {
    open: boolean;
    service: ServiceCatalogItem | null;
    onClose: () => void;
    onSaved?: () => Promise<void> | void;
}

interface ServiceCatalogItemPermissionsFormState {
    requiredPermissions: ServiceCatalogPermission[];
    requiredPermissionsTerms: ServiceCatalogPermissionTerms;
}

interface UseServiceCatalogItemDialogResult {
    activeService: ServiceCatalogItem | null;
    isEditMode: boolean;
    isBusy: boolean;
    name: string;
    tags: string[];
    description: string;
    iconType: ServiceCatalogIconType;
    predefinedIcon: string | null;
    selectedImageFile: File | null;
    imageFileError: string | null;
    actionsState: ServiceCatalogItemActionsFormState;
    permissionsState: ServiceCatalogItemPermissionsFormState;
    submitError: string;
    submitting: boolean;
    deleteDialogOpen: boolean;
    deleting: boolean;
    hasValidationError: boolean;
    setName: React.Dispatch<React.SetStateAction<string>>;
    setTags: React.Dispatch<React.SetStateAction<string[]>>;
    setDescription: React.Dispatch<React.SetStateAction<string>>;
    setIconType: React.Dispatch<React.SetStateAction<ServiceCatalogIconType>>;
    setPredefinedIcon: React.Dispatch<React.SetStateAction<string | null>>;
    setSelectedImageFile: React.Dispatch<React.SetStateAction<File | null>>;
    setImageFileError: React.Dispatch<React.SetStateAction<string | null>>;
    setActionsState: React.Dispatch<
        React.SetStateAction<ServiceCatalogItemActionsFormState>
    >;
    setPermissionsState: React.Dispatch<
        React.SetStateAction<ServiceCatalogItemPermissionsFormState>
    >;
    setDeleteDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
    handleDialogClose: (
        event: object,
        reason: "backdropClick" | "escapeKeyDown"
    ) => void;
    handleSave: () => Promise<void>;
    handleDelete: () => Promise<void>;
}

const DEFAULT_ACTIONS_STATE: ServiceCatalogItemActionsFormState = {
    knownActions: SERVICE_CATALOG_ACTION_TYPES.reduce(
        (result, actionType) => {
            result[actionType] = {
                selected: false,
                description: "",
                url: "",
                existingActions: [],
            };
            return result;
        },
        {} as ServiceCatalogItemActionsFormState["knownActions"]
    ),
    unknownActions: [],
};

const DEFAULT_PERMISSIONS_STATE: ServiceCatalogItemPermissionsFormState = {
    requiredPermissions: [],
    requiredPermissionsTerms: {},
};

function normalizePermissionTerms(
    requiredPermissions: readonly ServiceCatalogPermission[],
    requiredPermissionsTerms: ServiceCatalogPermissionTerms
): ServiceCatalogPermissionTerms {
    const normalizedTerms: ServiceCatalogPermissionTerms = {};

    requiredPermissions.forEach((permission) => {
        const trimmedTerm = requiredPermissionsTerms[permission]?.trim() ?? "";
        if (trimmedTerm.length > 0) {
            normalizedTerms[permission] = trimmedTerm;
        }
    });

    return normalizedTerms;
}

function serializeActions(
    formState: ServiceCatalogItemActionsFormState
): ServiceCatalogAction[] {
    const knownActions: ServiceCatalogAction[] =
        SERVICE_CATALOG_ACTION_TYPES.flatMap((actionType) => {
            const action = formState.knownActions[actionType];
            if (!action.selected) {
                return [];
            }

            return [
                {
                    action_type: actionType,
                    description: action.description.trim(),
                    data:
                        actionType === "OPEN" || actionType === "CLUSTER_USAGE"
                            ? action.url.trim()
                            : (action.existingActions[0]?.data ?? null),
                },
            ];
        });

    return [...knownActions, ...formState.unknownActions];
}

export default function useServiceCatalogItemDialog({
    open,
    service,
    onClose,
    onSaved,
}: ServiceCatalogItemDialogProps): UseServiceCatalogItemDialogResult {
    const [savedServiceOverride, setSavedServiceOverride] =
        React.useState<ServiceCatalogItem | null>(null);
    const [name, setName] = React.useState("");
    const [tags, setTags] = React.useState<string[]>([]);
    const [description, setDescription] = React.useState("");
    const [iconType, setIconType] =
        React.useState<ServiceCatalogIconType>("predefined");
    const [predefinedIcon, setPredefinedIcon] = React.useState<string | null>(
        null
    );
    const [selectedImageFile, setSelectedImageFile] =
        React.useState<File | null>(null);
    const [imageFileError, setImageFileError] = React.useState<string | null>(
        null
    );
    const [actionsState, setActionsState] =
        React.useState<ServiceCatalogItemActionsFormState>(
            DEFAULT_ACTIONS_STATE
        );
    const [permissionsState, setPermissionsState] =
        React.useState<ServiceCatalogItemPermissionsFormState>(
            DEFAULT_PERMISSIONS_STATE
        );
    const [submitError, setSubmitError] = React.useState("");
    const [submitting, setSubmitting] = React.useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);

    const activeService = savedServiceOverride ?? service;
    const isEditMode = activeService !== null;
    const isBusy = submitting || deleting;

    React.useEffect(() => {
        if (!open) {
            return;
        }

        setSavedServiceOverride(null);
        setName(service?.name ?? "");
        setTags([...(service?.tags ?? [])]);
        setDescription(service?.description ?? "");
        setIconType(
            service?.icon !== null && service?.icon !== undefined
                ? "predefined"
                : service?.image_url !== null &&
                    service?.image_url !== undefined
                  ? "file-upload"
                  : "predefined"
        );
        setPredefinedIcon(service?.icon ?? null);
        setSelectedImageFile(null);
        setImageFileError(null);
        setActionsState(DEFAULT_ACTIONS_STATE);
        setPermissionsState(DEFAULT_PERMISSIONS_STATE);
        setSubmitError("");
        setSubmitting(false);
        setDeleteDialogOpen(false);
        setDeleting(false);
    }, [open, service]);

    const openAction = actionsState.knownActions.OPEN;
    const clusterUsageAction = actionsState.knownActions.CLUSTER_USAGE;
    const hasExistingImage =
        activeService?.image_url !== null &&
        activeService?.image_url !== undefined;
    const hasValidationError =
        name.trim().length === 0 ||
        description.trim().length === 0 ||
        (iconType === "predefined" && predefinedIcon === null) ||
        (iconType === "file-upload" &&
            selectedImageFile === null &&
            !hasExistingImage) ||
        imageFileError !== null ||
        (openAction.selected && openAction.description.trim().length === 0) ||
        (openAction.selected && openAction.url.trim().length === 0) ||
        (clusterUsageAction.selected &&
            clusterUsageAction.description.trim().length === 0) ||
        (clusterUsageAction.selected &&
            clusterUsageAction.url.trim().length === 0);

    const handleDialogClose = (
        _event: object,
        reason: "backdropClick" | "escapeKeyDown"
    ): void => {
        if (
            !isBusy &&
            (reason === "backdropClick" || reason === "escapeKeyDown")
        ) {
            onClose();
        }
    };

    const handleSave = async (): Promise<void> => {
        if (isBusy || hasValidationError) {
            return;
        }

        const payloadValues: ServiceCatalogItemPayload = {
            name: name.trim(),
            description: description.trim(),
            available_actions: serializeActions(actionsState),
            tags: [...tags],
            icon: iconType === "predefined" ? predefinedIcon : null,
            required_permissions: [...permissionsState.requiredPermissions],
            required_permissions_terms: normalizePermissionTerms(
                permissionsState.requiredPermissions,
                permissionsState.requiredPermissionsTerms
            ),
        };

        setSubmitting(true);
        setSubmitError("");

        try {
            let savedService: ServiceCatalogItem | null;

            if (isEditMode) {
                if (
                    activeService?._id === null ||
                    activeService?._id === undefined
                ) {
                    setSubmitError(
                        "This service has no identifier and cannot be updated."
                    );
                    return;
                }
                savedService = await updateServiceCatalogItem(
                    activeService._id,
                    {
                        ...payloadValues,
                        image_url: iconType === "predefined" ? null : undefined,
                    }
                );
                if (savedService === null) {
                    setSubmitError(
                        "Failed to update the service. Please try again."
                    );
                    return;
                }
            } else {
                savedService = await createServiceCatalogItem(payloadValues);
                if (savedService === null) {
                    setSubmitError(
                        "Failed to create the service. Please try again."
                    );
                    return;
                }
                setSavedServiceOverride(savedService);
            }

            if (iconType === "file-upload" && selectedImageFile !== null) {
                if (savedService._id === null) {
                    setSubmitError(
                        "The service was saved, but its image could not be uploaded because no item identifier was returned."
                    );
                    await onSaved?.();
                    return;
                }

                const uploadedService = await uploadServiceCatalogItemImage(
                    savedService._id,
                    selectedImageFile
                );
                if (uploadedService === null) {
                    setSavedServiceOverride(savedService);
                    setSubmitError(
                        `The service was ${isEditMode ? "updated" : "created"}, but the image upload failed. You can close this dialog and edit the service again to retry the image upload.`
                    );
                    await onSaved?.();
                    return;
                }
                savedService = uploadedService;
                setSavedServiceOverride(savedService);
            }

            await onSaved?.();
            onClose();
        } catch {
            setSubmitError(
                `Failed to ${isEditMode ? "update" : "create"} the service. Please try again.`
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (): Promise<void> => {
        if (!isEditMode || deleting || submitting) {
            return;
        }
        if (activeService?._id === null || activeService?._id === undefined) {
            setDeleteDialogOpen(false);
            setSubmitError(
                "This service has no identifier and cannot be deleted."
            );
            return;
        }

        setDeleting(true);
        setSubmitError("");
        try {
            const deleted = await deleteServiceCatalogItem(activeService._id);
            if (!deleted) {
                setDeleteDialogOpen(false);
                setSubmitError(
                    "Failed to delete the service. Please try again."
                );
                return;
            }
            setDeleteDialogOpen(false);
            await onSaved?.();
            onClose();
        } catch {
            setDeleteDialogOpen(false);
            setSubmitError("Failed to delete the service. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    return {
        activeService,
        isEditMode,
        isBusy,
        name,
        tags,
        description,
        iconType,
        predefinedIcon,
        selectedImageFile,
        imageFileError,
        actionsState,
        permissionsState,
        submitError,
        submitting,
        deleteDialogOpen,
        deleting,
        hasValidationError,
        setName,
        setTags,
        setDescription,
        setIconType,
        setPredefinedIcon,
        setSelectedImageFile,
        setImageFileError,
        setActionsState,
        setPermissionsState,
        setDeleteDialogOpen,
        handleDialogClose,
        handleSave,
        handleDelete,
    };
}

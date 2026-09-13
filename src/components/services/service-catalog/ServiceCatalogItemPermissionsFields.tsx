import React from "react";
import { Autocomplete, Stack, TextField, Typography } from "@mui/material";
import { ServiceCatalogPermissionTerms } from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogPermission, {
    SERVICE_CATALOG_PERMISSIONS,
} from "../../../interfaces/serviceCatalog/ServiceCatalogPermission.ts";

const PERMISSION_LABELS: Record<ServiceCatalogPermission, string> = {
    PI_PC: "PI / PC",
    HPC_CENTER: "HPC Center",
};

const EMPTY_REQUIRED_PERMISSIONS: readonly ServiceCatalogPermission[] = [];
const EMPTY_REQUIRED_PERMISSIONS_TERMS: ServiceCatalogPermissionTerms = {};

interface ServiceCatalogItemPermissionsFormState {
    requiredPermissions: ServiceCatalogPermission[];
    requiredPermissionsTerms: ServiceCatalogPermissionTerms;
}

interface ServiceCatalogItemPermissionsFieldsProps {
    open: boolean;
    serviceId: string | null;
    requiredPermissions?: readonly ServiceCatalogPermission[];
    requiredPermissionsTerms?: ServiceCatalogPermissionTerms;
    onChange?: (state: ServiceCatalogItemPermissionsFormState) => void;
}

function createInitialState(
    requiredPermissions: readonly ServiceCatalogPermission[],
    requiredPermissionsTerms: ServiceCatalogPermissionTerms
): ServiceCatalogItemPermissionsFormState {
    return {
        requiredPermissions: [...requiredPermissions],
        requiredPermissionsTerms: { ...requiredPermissionsTerms },
    };
}

export default function ServiceCatalogItemPermissionsFields({
    open,
    serviceId,
    requiredPermissions = EMPTY_REQUIRED_PERMISSIONS,
    requiredPermissionsTerms = EMPTY_REQUIRED_PERMISSIONS_TERMS,
    onChange,
}: ServiceCatalogItemPermissionsFieldsProps): React.ReactElement {
    const [formState, setFormState] =
        React.useState<ServiceCatalogItemPermissionsFormState>(() =>
            createInitialState(requiredPermissions, requiredPermissionsTerms)
        );

    React.useEffect(() => {
        if (open) {
            setFormState(
                createInitialState(
                    requiredPermissions,
                    requiredPermissionsTerms
                )
            );
        }
    }, [open, requiredPermissions, requiredPermissionsTerms, serviceId]);

    React.useEffect(() => {
        onChange?.(formState);
    }, [formState, onChange]);

    const updateRequiredPermissions = (
        permissions: ServiceCatalogPermission[]
    ): void => {
        setFormState(
            (currentState: ServiceCatalogItemPermissionsFormState) => ({
                ...currentState,
                requiredPermissions: permissions,
            })
        );
    };

    const updateTerm = (
        permission: ServiceCatalogPermission,
        value: string
    ): void => {
        setFormState(
            (currentState: ServiceCatalogItemPermissionsFormState) => ({
                ...currentState,
                requiredPermissionsTerms: {
                    ...currentState.requiredPermissionsTerms,
                    [permission]: value,
                },
            })
        );
    };

    return (
        <Stack spacing={1.5}>
            <Typography variant="subtitle1">Required permissions</Typography>
            <Autocomplete
                multiple
                options={[...SERVICE_CATALOG_PERMISSIONS]}
                value={formState.requiredPermissions}
                onChange={(_, permissions) =>
                    updateRequiredPermissions(permissions)
                }
                getOptionLabel={(permission) => PERMISSION_LABELS[permission]}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        label="Required permissions"
                        helperText="Select any permissions users must request before using this service."
                    />
                )}
            />
            {formState.requiredPermissions.map(
                (permission: ServiceCatalogPermission) => (
                    <TextField
                        key={permission}
                        label={`Terms for ${PERMISSION_LABELS[permission]}`}
                        value={
                            formState.requiredPermissionsTerms[permission] ?? ""
                        }
                        onChange={(event) =>
                            updateTerm(permission, event.currentTarget.value)
                        }
                        helperText="Optional human-readable terms shown to users for this permission step."
                        multiline
                        minRows={4}
                        fullWidth
                    />
                )
            )}
        </Stack>
    );
}

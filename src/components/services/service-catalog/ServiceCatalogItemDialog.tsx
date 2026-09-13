import React from "react";
import {
    Alert,
    Autocomplete,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
} from "@mui/material";
import ServiceCatalogItem from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogItemIconFields from "./ServiceCatalogItemIconFields.tsx";
import ServiceCatalogItemActionsFields from "./ServiceCatalogItemActionsFields.tsx";
import ServiceCatalogItemPermissionsFields from "./ServiceCatalogItemPermissionsFields.tsx";
import ServiceCatalogItemDeleteDialog from "./ServiceCatalogItemDeleteDialog.tsx";
import useServiceCatalogItemDialog from "./useServiceCatalogItemDialog.ts";

interface ServiceCatalogItemDialogProps {
    open: boolean;
    service: ServiceCatalogItem | null;
    onClose: () => void;
    onSaved?: () => Promise<void> | void;
}

export default function ServiceCatalogItemDialog({
    open,
    service,
    onClose,
    onSaved,
}: ServiceCatalogItemDialogProps): React.ReactElement {
    const dialog = useServiceCatalogItemDialog({
        open,
        service,
        onClose,
        onSaved,
    });

    return (
        <>
            <Dialog
                open={open}
                onClose={dialog.handleDialogClose}
                maxWidth="md"
                fullWidth
                disableEscapeKeyDown={dialog.isBusy}
            >
                <DialogTitle sx={{ pb: 1 }}>
                    {dialog.isEditMode ? "Edit Service" : "Add Service"}
                </DialogTitle>
                <DialogContent sx={{ maxHeight: "70vh" }}>
                    <Stack spacing={3} sx={{ pt: 1 }}>
                        {dialog.submitError.length > 0 ? (
                            <Alert severity="error">{dialog.submitError}</Alert>
                        ) : null}
                        <TextField
                            label="Name"
                            value={dialog.name}
                            onChange={(event) =>
                                dialog.setName(event.currentTarget.value)
                            }
                            error={dialog.name.trim().length === 0}
                            helperText={
                                dialog.name.trim().length === 0
                                    ? "Name is required."
                                    : "Display name of the service"
                            }
                            required
                            fullWidth
                            autoComplete="off"
                        />
                        <Autocomplete
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Tags"
                                    helperText="Tags which will be used to group services."
                                />
                            )}
                            options={[]}
                            freeSolo
                            fullWidth
                            multiple
                            value={dialog.tags}
                            onChange={(_, values) => dialog.setTags(values)}
                        />
                        <TextField
                            label="Description"
                            value={dialog.description}
                            onChange={(event) =>
                                dialog.setDescription(event.currentTarget.value)
                            }
                            error={dialog.description.trim().length === 0}
                            helperText={
                                dialog.description.trim().length === 0
                                    ? "Description is required."
                                    : "A short description which will be used to inform a user what this service is about"
                            }
                            multiline
                            minRows={4}
                            required
                            fullWidth
                        />
                        <ServiceCatalogItemIconFields
                            iconType={dialog.iconType}
                            predefinedIcon={dialog.predefinedIcon}
                            existingImageUrl={
                                dialog.activeService?.image_url ?? null
                            }
                            selectedImageFile={dialog.selectedImageFile}
                            fileError={dialog.imageFileError}
                            onIconTypeChange={dialog.setIconType}
                            onPredefinedIconChange={dialog.setPredefinedIcon}
                            onSelectedImageFileChange={(file, error) => {
                                dialog.setSelectedImageFile(file);
                                dialog.setImageFileError(error);
                            }}
                        />
                        <ServiceCatalogItemActionsFields
                            open={open}
                            serviceId={dialog.activeService?._id ?? null}
                            availableActions={
                                dialog.activeService?.available_actions
                            }
                            onChange={dialog.setActionsState}
                        />
                        <ServiceCatalogItemPermissionsFields
                            open={open}
                            serviceId={dialog.activeService?._id ?? null}
                            requiredPermissions={
                                dialog.activeService?.required_permissions
                            }
                            requiredPermissionsTerms={
                                dialog.activeService?.required_permissions_terms
                            }
                            onChange={dialog.setPermissionsState}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    {dialog.isEditMode ? (
                        <Button
                            color="error"
                            disabled={dialog.isBusy}
                            onClick={() => dialog.setDeleteDialogOpen(true)}
                        >
                            Delete
                        </Button>
                    ) : null}
                    <Button onClick={onClose} disabled={dialog.isBusy}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        disabled={dialog.isBusy || dialog.hasValidationError}
                        onClick={() => {
                            void dialog.handleSave();
                        }}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
            <ServiceCatalogItemDeleteDialog
                open={dialog.deleteDialogOpen}
                deleting={dialog.deleting}
                onClose={() => {
                    if (!dialog.deleting) {
                        dialog.setDeleteDialogOpen(false);
                    }
                }}
                onConfirm={() => {
                    void dialog.handleDelete();
                }}
            />
        </>
    );
}

import React from "react";
import ConfirmDialog from "../../ConfirmDialog.tsx";

interface ServiceCatalogItemDeleteDialogProps {
    open: boolean;
    deleting: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function ServiceCatalogItemDeleteDialog({
    open,
    deleting,
    onClose,
    onConfirm,
}: ServiceCatalogItemDeleteDialogProps): React.ReactElement {
    return (
        <ConfirmDialog
            open={open}
            title="Delete service"
            description="Are you sure to delete this service? All projects which are currently allowed to use this service will not be able to use it afterwards. This action cannot be undone."
            actionLabel="Delete"
            onClose={onClose}
            onConfirm={onConfirm}
            closeDisabled={deleting}
            confirmDisabled={deleting}
            confirming={deleting}
        />
    );
}

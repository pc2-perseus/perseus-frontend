import React from "react";
import ConfirmDialog from "../../ConfirmDialog.tsx";

interface ServiceCatalogRequestRejectDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export default function ServiceCatalogRequestRejectDialog({
    open,
    onClose,
    onConfirm,
}: ServiceCatalogRequestRejectDialogProps): React.ReactElement {
    return (
        <ConfirmDialog
            open={open}
            title="Reject request"
            description="Are you sure you want to reject this service catalog request?"
            actionLabel="Reject request"
            onClose={onClose}
            onConfirm={onConfirm}
        />
    );
}

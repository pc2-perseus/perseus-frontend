import React from "react";
import SystemStatusConfirmDialog from "../system-status/SystemStatusConfirmDialog.tsx";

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
        <SystemStatusConfirmDialog
            open={open}
            title="Reject request"
            description="Are you sure you want to reject this service catalog request?"
            actionLabel="Reject request"
            onClose={onClose}
            onConfirm={onConfirm}
        />
    );
}

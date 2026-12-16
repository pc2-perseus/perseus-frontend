import ConfirmDialog from "../../ConfirmDialog.tsx";
// React imports
import React from "react";

// MUI imports

// Custom imports
import EmailTemplate from "../../../interfaces/EmailTemplate.ts";

export default function DeleteDialog({
    onHide,
    onDelete,
    template,
}: {
    onHide: () => void;
    onDelete: () => void;
    template: EmailTemplate | null;
}): React.ReactElement {
    return (
        <ConfirmDialog
            open={template !== null}
            title={`Email template: ${template?.name ?? ""}`}
            description="Are you sure you want to delete the email template?"
            actionLabel="Delete"
            actionColor="primary"
            cancelLabel="Back"
            maxWidth="md"
            onClose={onHide}
            onConfirm={onDelete}
        />
    );
}

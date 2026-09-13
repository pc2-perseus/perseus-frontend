import React from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
} from "@mui/material";

export default function SystemStatusConfirmDialog({
    open,
    title,
    description,
    actionLabel,
    onClose,
    onConfirm,
    closeDisabled = false,
    confirmDisabled = false,
    confirming = false,
}: {
    open: boolean;
    title: string;
    description: string;
    actionLabel: string;
    onClose: () => void;
    onConfirm: () => void;
    closeDisabled?: boolean;
    confirmDisabled?: boolean;
    confirming?: boolean;
}): React.ReactElement {
    return (
        <Dialog
            open={open}
            onClose={closeDisabled ? undefined : onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{description}</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={closeDisabled}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="error"
                    onClick={onConfirm}
                    disabled={confirmDisabled}
                    loading={confirming}
                >
                    {actionLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

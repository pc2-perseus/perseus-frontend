import React from "react";
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
} from "@mui/material";

export default function ConfirmDialog({
    open,
    title,
    description,
    actionLabel,
    onClose,
    onConfirm,
    closeDisabled = false,
    confirmDisabled = false,
    confirming = false,
    actionColor = "error",
    error = "",
    cancelLabel = "Cancel",
    maxWidth = "sm",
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
    actionColor?: "primary" | "error";
    error?: string;
    cancelLabel?: string;
    maxWidth?: "xs" | "sm" | "md" | "lg" | "xl" | false;
}): React.ReactElement {
    return (
        <Dialog
            open={open}
            onClose={closeDisabled ? undefined : onClose}
            maxWidth={maxWidth}
            fullWidth
        >
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <DialogContentText>{description}</DialogContentText>
                {error.length > 0 ? (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                ) : null}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={closeDisabled}>
                    {cancelLabel}
                </Button>
                <Button
                    variant="contained"
                    color={actionColor}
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

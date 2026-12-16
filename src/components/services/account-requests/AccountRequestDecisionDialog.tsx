import React from "react";
import ConfirmDialog from "../../ConfirmDialog.tsx";
import AccountRequestDecision from "../../../interfaces/accountRequests/AccountRequestDecision.ts";

interface AccountRequestDecisionDialogProps {
    open: boolean;
    action: AccountRequestDecision;
    personLabel: string;
    pending: boolean;
    error?: string;
    onClose: () => void;
    onConfirm: () => void;
}

export default function AccountRequestDecisionDialog({
    open,
    action,
    personLabel,
    pending,
    error = "",
    onClose,
    onConfirm,
}: AccountRequestDecisionDialogProps): React.ReactElement {
    const approving = action === "approve";
    return (
        <ConfirmDialog
            open={open}
            title={
                approving ? "Approve account request" : "Deny account request"
            }
            description={`The account request for ${personLabel} will be marked ${approving ? "approved" : "denied"}. Do you want to continue?`}
            actionLabel={approving ? "Confirm approval" : "Confirm denial"}
            actionColor={approving ? "primary" : "error"}
            closeDisabled={pending}
            confirmDisabled={pending}
            confirming={pending}
            error={error}
            onClose={() => {
                if (!pending) onClose();
            }}
            onConfirm={() => {
                if (!pending) onConfirm();
            }}
        />
    );
}

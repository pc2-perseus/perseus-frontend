import React from "react";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import AccountRequestsTable from "./AccountRequestsTable.tsx";
import useAccountRequests from "./useAccountRequests.ts";
import type { AccountRequestDecisionResult } from "./useAccountRequests.ts";

export default function AccountRequestsPanel(): React.ReactElement {
    const {
        requests,
        personsByOid,
        requestsLoading,
        requestsError,
        pendingDecision,
        loadData,
        approveRequest,
        denyRequest,
    } = useAccountRequests();
    const [feedback, setFeedback] =
        React.useState<AccountRequestDecisionResult | null>(null);
    const busy = requestsLoading || pendingDecision !== null;

    return (
        <Stack spacing={2}>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    flexWrap: "wrap",
                }}
            >
                <Typography variant="h5">Open Requests</Typography>
                <Button
                    size="small"
                    disabled={busy}
                    onClick={() => {
                        void loadData();
                    }}
                >
                    Refresh
                </Button>
            </Box>

            {feedback !== null ? (
                <Alert
                    severity={
                        feedback.status === "success"
                            ? "success"
                            : feedback.status === "error"
                              ? "error"
                              : "warning"
                    }
                    onClose={() => setFeedback(null)}
                >
                    {feedback.status === "success"
                        ? "The account request decision was recorded."
                        : feedback.status === "conflict"
                          ? "This account request has already been processed or is no longer open."
                          : feedback.status === "error"
                            ? feedback.message
                            : "Another decision is being processed. Please wait and try again."}
                </Alert>
            ) : null}

            {requestsError.length > 0 ? (
                <Alert
                    severity="error"
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            disabled={busy}
                            onClick={() => {
                                void loadData();
                            }}
                        >
                            Retry
                        </Button>
                    }
                >
                    Unable to load the current account request list.{" "}
                    {requestsError}
                </Alert>
            ) : null}

            {/* Keep the table and its dialog mounted through decision refreshes. */}
            <Box hidden={requestsError.length > 0 && !requestsLoading}>
                <AccountRequestsTable
                    requests={requests}
                    personsByOid={personsByOid}
                    requestsLoading={requestsLoading}
                    pendingDecision={pendingDecision}
                    onApprove={(request) => {
                        setFeedback(null);
                        return approveRequest(request);
                    }}
                    onDeny={(request) => {
                        setFeedback(null);
                        return denyRequest(request);
                    }}
                    onDecisionResult={setFeedback}
                />
            </Box>
        </Stack>
    );
}

import React from "react";
import { Link } from "react-router-dom";
import {
    Box,
    Button,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";
import getAPIErrorMessage from "../../../api/getAPIErrorMessage.ts";
import AccountRequest from "../../../interfaces/accountRequests/AccountRequest.ts";
import AccountRequestDecision from "../../../interfaces/accountRequests/AccountRequestDecision.ts";
import personFullName from "../../../utils/personFullName.ts";
import LoadingBar from "../../LoadingBar.tsx";
import AccountRequestDecisionDialog from "./AccountRequestDecisionDialog.tsx";
import type {
    AccountRequestDecisionResult,
    UseAccountRequestsResult,
} from "./useAccountRequests.ts";

interface AccountRequestsTableProps {
    requests: UseAccountRequestsResult["requests"];
    personsByOid: UseAccountRequestsResult["personsByOid"];
    pendingDecision: UseAccountRequestsResult["pendingDecision"];
    requestsLoading?: boolean;
    onApprove: UseAccountRequestsResult["approveRequest"];
    onDeny: UseAccountRequestsResult["denyRequest"];
    onDecisionResult?: (result: AccountRequestDecisionResult) => void;
}

export default function AccountRequestsTable({
    requests,
    personsByOid,
    pendingDecision,
    requestsLoading = false,
    onApprove,
    onDeny,
    onDecisionResult,
}: AccountRequestsTableProps): React.ReactElement {
    const [selection, setSelection] = React.useState<{
        request: AccountRequest;
        action: AccountRequestDecision;
    } | null>(null);
    const [submitting, setSubmitting] = React.useState(false);
    const [error, setError] = React.useState("");
    const inFlight = React.useRef(false);
    const mounted = React.useRef(false);
    const busy = submitting || pendingDecision !== null;

    React.useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);

    function selectRequest(
        request: AccountRequest,
        action: AccountRequestDecision
    ): void {
        if (
            busy ||
            inFlight.current ||
            requestsLoading ||
            request._id === null ||
            (action === "approve" && !personsByOid[request.person_oid])
        )
            return;
        setError("");
        setSelection({ request, action });
    }

    async function confirmDecision(): Promise<void> {
        if (selection === null || busy || inFlight.current) return;
        inFlight.current = true;
        setSubmitting(true);
        setError("");
        let result: AccountRequestDecisionResult;
        try {
            result = await (selection.action === "approve"
                ? onApprove(selection.request)
                : onDeny(selection.request));
        } catch (cause) {
            result = {
                status: "error",
                statusCode: null,
                message: getAPIErrorMessage(
                    cause,
                    "Failed to process the account request. Please try again."
                ),
            };
        } finally {
            inFlight.current = false;
            if (mounted.current) setSubmitting(false);
        }
        if (!mounted.current) return;
        if (result.status === "success" || result.status === "conflict") {
            setSelection(null);
        } else if (result.status === "error") {
            setError(result.message);
        } else {
            setError(
                "Another decision is being processed. Please wait and try again."
            );
        }
        onDecisionResult?.(result);
    }

    const selectedPerson =
        selection === null ? null : personsByOid[selection.request.person_oid];
    const personLabel = selectedPerson
        ? personFullName(selectedPerson)
        : `person ${selection?.request.person_oid ?? ""} (details unavailable)`;

    return (
        <>
            <TableContainer
                component={Paper}
                variant="outlined"
                sx={{
                    width: "100%",
                    overflowX: "auto",
                    maxWidth: "100%",
                    borderRadius: 2,
                }}
            >
                <Table
                    size="small"
                    aria-label="Open account requests"
                    aria-busy={requestsLoading}
                    sx={{
                        width: "100%",
                        minWidth: { xs: 480, sm: 600 },
                        tableLayout: "fixed",
                        "& .MuiTableCell-root": {
                            py: 0.75,
                            px: 1,
                            verticalAlign: "top",
                            wordBreak: "break-word",
                            overflowWrap: "anywhere",
                        },
                    }}
                >
                    <TableHead>
                        <TableRow>
                            <TableCell>Person / full name</TableCell>
                            <TableCell>Nationalities</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {requestsLoading ? (
                            <TableRow>
                                <TableCell colSpan={3}>
                                    <LoadingBar />
                                    <Typography role="status" variant="body2">
                                        Loading account requests…
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : requests.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3}>
                                    <Typography color="text.secondary">
                                        No open account requests.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            requests.map((request, index) => {
                                const person = personsByOid[request.person_oid];
                                const actionDisabled =
                                    busy || request._id === null;
                                const approveDisabled =
                                    actionDisabled ||
                                    person === null ||
                                    person === undefined;
                                return (
                                    <TableRow
                                        key={
                                            request._id ??
                                            `${request.person_oid}-${index}`
                                        }
                                    >
                                        <TableCell>
                                            {person ? (
                                                person._id !== null ? (
                                                    <Link
                                                        to={`/PersonSearch/${encodeURIComponent(person._id)}`}
                                                        style={{
                                                            color: "inherit",
                                                        }}
                                                    >
                                                        {personFullName(person)}
                                                    </Link>
                                                ) : (
                                                    personFullName(person)
                                                )
                                            ) : (
                                                <>
                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                    >
                                                        Person details
                                                        unavailable
                                                    </Typography>
                                                    <Typography variant="caption">
                                                        Person ID:{" "}
                                                        {request.person_oid}
                                                    </Typography>
                                                </>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {person
                                                ? person.nationalities.join(
                                                      ", "
                                                  ) || "-"
                                                : "Unavailable"}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: {
                                                        xs: "column",
                                                        sm: "row",
                                                    },
                                                    justifyContent: "flex-end",
                                                    gap: 1,
                                                    flexWrap: "wrap",
                                                }}
                                            >
                                                <Tooltip
                                                    title={
                                                        approveDisabled &&
                                                        !actionDisabled
                                                            ? "Approval is unavailable until the requester details, including nationalities, can be loaded."
                                                            : ""
                                                    }
                                                >
                                                    <span>
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            disabled={
                                                                approveDisabled
                                                            }
                                                            onClick={() =>
                                                                selectRequest(
                                                                    request,
                                                                    "approve"
                                                                )
                                                            }
                                                        >
                                                            Approve
                                                        </Button>
                                                    </span>
                                                </Tooltip>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    color="error"
                                                    disabled={actionDisabled}
                                                    onClick={() =>
                                                        selectRequest(
                                                            request,
                                                            "deny"
                                                        )
                                                    }
                                                >
                                                    Deny
                                                </Button>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
            <AccountRequestDecisionDialog
                open={selection !== null}
                action={selection?.action ?? "approve"}
                personLabel={personLabel}
                pending={busy}
                error={error}
                onClose={() => {
                    if (!busy && !inFlight.current) setSelection(null);
                }}
                onConfirm={() => {
                    void confirmDecision();
                }}
            />
        </>
    );
}

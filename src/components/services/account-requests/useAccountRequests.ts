import React from "react";

import decideAccountRequest from "../../../api/account-requests/decideAccountRequest.ts";
import getAccountRequests from "../../../api/account-requests/getAccountRequests.ts";
import getAPIErrorMessage from "../../../api/getAPIErrorMessage.ts";
import getPersonDetails from "../../../api/person-search/getPersonDetails.ts";
import AccountRequest from "../../../interfaces/accountRequests/AccountRequest.ts";
import AccountRequestDecision from "../../../interfaces/accountRequests/AccountRequestDecision.ts";
import Person from "../../../interfaces/Person.ts";

export type AccountRequestDecisionResult =
    | { status: "success"; statusCode: number }
    | { status: "conflict"; statusCode: 409; message: string }
    | { status: "error"; statusCode: number | null; message: string }
    | { status: "busy" };

export interface PendingAccountRequestDecision {
    requestOid: string;
    action: AccountRequestDecision;
}

export interface UseAccountRequestsResult {
    requests: AccountRequest[];
    personsByOid: Record<string, Person | null>;
    requestsLoading: boolean;
    requestsError: string;
    pendingDecision: PendingAccountRequestDecision | null;
    decisionResult: AccountRequestDecisionResult | null;
    loadData: () => Promise<void>;
    approveRequest: (
        request: AccountRequest
    ) => Promise<AccountRequestDecisionResult>;
    denyRequest: (
        request: AccountRequest
    ) => Promise<AccountRequestDecisionResult>;
}

function responseErrorMessage(
    statusCode: number,
    value: unknown,
    fallback: string
): string {
    if (statusCode === 401) {
        fallback = "Your session has expired. Please sign in again.";
    } else if (statusCode === 403) {
        fallback = "You are not authorized to access account requests.";
    } else if (statusCode === 404) {
        fallback = "This account request could not be found.";
    } else if (statusCode === 409) {
        fallback =
            "This account request has already been processed or is no longer open.";
    }
    return getAPIErrorMessage(value, fallback);
}

export default function useAccountRequests(): UseAccountRequestsResult {
    const [requests, setRequests] = React.useState<AccountRequest[]>([]);
    const [personsByOid, setPersonsByOid] = React.useState<
        Record<string, Person | null>
    >({});
    const [requestsLoading, setRequestsLoading] = React.useState(true);
    const [requestsError, setRequestsError] = React.useState("");
    const [pendingDecision, setPendingDecision] =
        React.useState<PendingAccountRequestDecision | null>(null);
    const [decisionResult, setDecisionResult] =
        React.useState<AccountRequestDecisionResult | null>(null);

    const mounted = React.useRef(false);
    const lifecycle = React.useRef(0);
    const loadSequence = React.useRef(0);
    // A ref closes the gap before React renders the pending state.
    const decisionInFlight = React.useRef(false);

    const loadData = React.useCallback(async (): Promise<void> => {
        if (!mounted.current) return;
        const sequence = ++loadSequence.current;
        const isCurrent = () =>
            mounted.current && sequence === loadSequence.current;
        const fallback = "Failed to load account requests. Please try again.";
        setRequestsLoading(true);
        setRequestsError("");

        try {
            const response = await getAccountRequests();
            if (!isCurrent()) return;
            if (response.statusCode !== 200 || response.value === null) {
                setRequestsError(
                    responseErrorMessage(
                        response.statusCode,
                        response.value,
                        fallback
                    )
                );
                return;
            }

            const loadedRequests = response.value.requests;
            const personOids = [
                ...new Set(loadedRequests.map((request) => request.person_oid)),
            ];
            const persons = await Promise.all(
                personOids.map(
                    async (personOid): Promise<[string, Person | null]> => [
                        personOid,
                        await getPersonDetails(personOid).catch(() => null),
                    ]
                )
            );
            if (!isCurrent()) return;
            setRequests(loadedRequests);
            setPersonsByOid(Object.fromEntries(persons));
        } catch {
            if (isCurrent()) setRequestsError(fallback);
        } finally {
            if (isCurrent()) setRequestsLoading(false);
        }
    }, []);

    React.useEffect(() => {
        mounted.current = true;
        lifecycle.current += 1;
        void loadData();
        return () => {
            mounted.current = false;
            loadSequence.current += 1;
            lifecycle.current += 1;
        };
    }, [loadData]);

    const decideRequest = React.useCallback(
        async (
            request: AccountRequest,
            action: AccountRequestDecision
        ): Promise<AccountRequestDecisionResult> => {
            if (decisionInFlight.current) return { status: "busy" };
            if (!mounted.current) {
                return {
                    status: "error",
                    statusCode: null,
                    message: "Account requests are no longer active.",
                };
            }
            if (request._id === null) {
                const result: AccountRequestDecisionResult = {
                    status: "error",
                    statusCode: null,
                    message:
                        "This request has no identifier and cannot be processed.",
                };
                setDecisionResult(result);
                return result;
            }

            decisionInFlight.current = true;
            const decisionLifecycle = lifecycle.current;
            const isCurrent = () =>
                mounted.current && decisionLifecycle === lifecycle.current;
            setPendingDecision({ requestOid: request._id, action });
            setDecisionResult(null);
            const fallback = `Failed to ${action} the account request. Please try again.`;

            try {
                const response = await decideAccountRequest(
                    request._id,
                    action
                );
                let result: AccountRequestDecisionResult;
                if (response.statusCode === 409) {
                    result = {
                        status: "conflict",
                        statusCode: 409,
                        message: responseErrorMessage(
                            409,
                            response.value,
                            fallback
                        ),
                    };
                } else if (
                    response.statusCode === 200 &&
                    response.value !== null
                ) {
                    result = {
                        status: "success",
                        statusCode: response.statusCode,
                    };
                } else {
                    result = {
                        status: "error",
                        statusCode: response.statusCode,
                        message: responseErrorMessage(
                            response.statusCode,
                            response.value,
                            fallback
                        ),
                    };
                }

                if (isCurrent()) {
                    setDecisionResult(result);
                    if (
                        result.status === "success" ||
                        result.status === "conflict"
                    ) {
                        await loadData();
                    }
                }
                return result;
            } catch {
                const result: AccountRequestDecisionResult = {
                    status: "error",
                    statusCode: null,
                    message: fallback,
                };
                if (isCurrent()) setDecisionResult(result);
                return result;
            } finally {
                decisionInFlight.current = false;
                if (isCurrent()) setPendingDecision(null);
            }
        },
        [loadData]
    );

    const approveRequest = React.useCallback(
        (request: AccountRequest) => decideRequest(request, "approve"),
        [decideRequest]
    );
    const denyRequest = React.useCallback(
        (request: AccountRequest) => decideRequest(request, "deny"),
        [decideRequest]
    );

    return {
        requests,
        personsByOid,
        requestsLoading,
        requestsError,
        pendingDecision,
        decisionResult,
        loadData,
        approveRequest,
        denyRequest,
    };
}

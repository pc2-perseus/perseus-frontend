import React from "react";
import { Alert, Box, Typography } from "@mui/material";

import ServiceCatalogItem from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import LoadingBar from "../../LoadingBar.tsx";
import ServiceCatalogRequestRejectDialog from "../../services/service-catalog/ServiceCatalogRequestRejectDialog.tsx";
import ServiceCatalogRequestsTable from "../../services/service-catalog/ServiceCatalogRequestsTable.tsx";
import useServiceCatalogRequests from "../../services/service-catalog/useServiceCatalogRequests.ts";

export default function ServiceRequestsWidget(): React.ReactElement | null {
    const {
        services,
        requests,
        requestsLoading,
        servicesError,
        requestsError,
        projectsByOid,
        personsByOid,
        actionLoadingRequestOid,
        actionError,
        requestToReject,
        setRequestToReject,
        loadData,
        decideRequest,
    } = useServiceCatalogRequests();

    React.useEffect(() => {
        void loadData();
    }, [loadData]);

    const servicesByOid: Map<string, ServiceCatalogItem> = new Map(
        services
            .filter(
                (service): service is ServiceCatalogItem & { _id: string } =>
                    service._id !== null
            )
            .map((service) => [service._id, service])
    );

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                }}
            >
                <Typography variant="h6">Open Service requests</Typography>
            </Box>

            {requestsLoading ? <LoadingBar /> : null}
            {!requestsLoading && servicesError.length > 0 ? (
                <Alert severity="error">{servicesError}</Alert>
            ) : null}
            {!requestsLoading && requestsError.length > 0 ? (
                <Alert severity="error">{requestsError}</Alert>
            ) : null}
            {actionError.length > 0 ? (
                <Alert severity="error">{actionError}</Alert>
            ) : null}
            {!requestsLoading &&
            requestsError.length === 0 &&
            requests.length === 0 ? (
                <Typography color="text.secondary">
                    No open requests.
                </Typography>
            ) : null}
            {!requestsLoading &&
            requestsError.length === 0 &&
            requests.length > 0 ? (
                <ServiceCatalogRequestsTable
                    requests={requests}
                    servicesByOid={servicesByOid}
                    projectsByOid={projectsByOid}
                    personsByOid={personsByOid}
                    actionLoadingRequestOid={actionLoadingRequestOid}
                    onApprove={(request) => {
                        void decideRequest(request, true);
                    }}
                    onReject={setRequestToReject}
                />
            ) : null}

            <ServiceCatalogRequestRejectDialog
                open={requestToReject !== null}
                onClose={() => setRequestToReject(null)}
                onConfirm={() => {
                    if (requestToReject !== null) {
                        const request = requestToReject;
                        setRequestToReject(null);
                        void decideRequest(request, false);
                    }
                }}
            />
        </Box>
    );
}

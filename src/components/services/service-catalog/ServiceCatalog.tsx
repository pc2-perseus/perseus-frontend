import React from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Stack,
    Typography,
} from "@mui/material";
import LoadingBar from "../../LoadingBar.tsx";
import ServiceCatalogItem from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogRequestsTable from "./ServiceCatalogRequestsTable.tsx";
import ServiceCatalogRequestRejectDialog from "./ServiceCatalogRequestRejectDialog.tsx";
import ServiceCatalogItemList from "./ServiceCatalogItemList.tsx";
import ServiceCatalogItemDialog from "./ServiceCatalogItemDialog.tsx";
import useServiceCatalogRequests from "./useServiceCatalogRequests.ts";

export default function ServiceCatalog(): React.ReactElement {
    const {
        services,
        requests,
        servicesLoading,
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
    const [isItemDialogOpen, setIsItemDialogOpen] =
        React.useState<boolean>(false);
    const [serviceToEdit, setServiceToEdit] =
        React.useState<ServiceCatalogItem | null>(null);

    React.useEffect(() => {
        void loadData();
        // loadData is intentionally run once when this page is mounted.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (
        servicesLoading &&
        requestsLoading &&
        services.length === 0 &&
        requests.length === 0 &&
        servicesError.length === 0 &&
        requestsError.length === 0
    ) {
        return <LoadingBar />;
    }

    const servicesByOid: Map<string, ServiceCatalogItem> = new Map(
        services
            .filter(
                (service): service is ServiceCatalogItem & { _id: string } =>
                    service._id !== null
            )
            .map((service) => [service._id, service])
    );

    return (
        <Box>
            <Stack spacing={3}>
                <Box>
                    <Typography variant="h4">Service Catalog</Typography>
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        Manage service access and review project requests.
                    </Typography>
                </Box>
                <Card variant="outlined">
                    <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                        <Stack spacing={2}>
                            <Typography variant="h5">Open Requests</Typography>
                            {requestsLoading ? <LoadingBar /> : null}
                            {!requestsLoading && requestsError.length > 0 ? (
                                <Alert
                                    severity="error"
                                    action={
                                        <Button
                                            color="inherit"
                                            size="small"
                                            onClick={() => {
                                                void loadData();
                                            }}
                                        >
                                            Retry
                                        </Button>
                                    }
                                >
                                    {requestsError}
                                </Alert>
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
                                    actionLoadingRequestOid={
                                        actionLoadingRequestOid
                                    }
                                    onApprove={(request) => {
                                        void decideRequest(request, true);
                                    }}
                                    onReject={setRequestToReject}
                                />
                            ) : null}
                        </Stack>
                    </CardContent>
                </Card>
                <Card variant="outlined">
                    <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                        <Stack spacing={2}>
                            {servicesLoading ? <LoadingBar /> : null}
                            {!servicesLoading && servicesError.length > 0 ? (
                                <Alert
                                    severity="error"
                                    action={
                                        <Button
                                            color="inherit"
                                            size="small"
                                            onClick={() => {
                                                void loadData();
                                            }}
                                        >
                                            Retry
                                        </Button>
                                    }
                                >
                                    {servicesError}
                                </Alert>
                            ) : null}
                            {!servicesLoading && servicesError.length === 0 ? (
                                <ServiceCatalogItemList
                                    services={services}
                                    onAdd={() => {
                                        setServiceToEdit(null);
                                        setIsItemDialogOpen(true);
                                    }}
                                    onEdit={(service: ServiceCatalogItem) => {
                                        setServiceToEdit(service);
                                        setIsItemDialogOpen(true);
                                    }}
                                />
                            ) : null}
                        </Stack>
                    </CardContent>
                </Card>
            </Stack>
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
            <ServiceCatalogItemDialog
                open={isItemDialogOpen}
                service={serviceToEdit}
                onSaved={loadData}
                onClose={() => {
                    setIsItemDialogOpen(false);
                    setServiceToEdit(null);
                }}
            />
        </Box>
    );
}

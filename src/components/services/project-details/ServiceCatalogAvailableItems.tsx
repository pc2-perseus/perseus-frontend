import React from "react";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Chip,
    Divider,
    FormControlLabel,
    Stack,
    Switch,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import createServiceCatalogAvailableItem from "../../../api/service-catalog/createServiceCatalogAvailableItem.ts";
import deleteServiceCatalogAvailableItemByProject from "../../../api/service-catalog/deleteServiceCatalogAvailableItemByProject.ts";
import getServiceCatalogAvailableItems from "../../../api/service-catalog/getServiceCatalogAvailableItems.ts";
import getServiceCatalogItems from "../../../api/service-catalog/getServiceCatalogItems.ts";
import LoadingBar from "../../LoadingBar.tsx";
import NavigationItemIcon from "../../NavigationItemIcon.tsx";
import SystemStatusConfirmDialog from "../system-status/SystemStatusConfirmDialog.tsx";
import ServiceCatalogAvailableItem from "../../../interfaces/serviceCatalog/ServiceCatalogAvailableItem.ts";
import ServiceCatalogItem from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";

interface ServiceCatalogAvailableItemsProps {
    projectId: string;
}

export default function ServiceCatalogAvailableItems({
    projectId,
}: ServiceCatalogAvailableItemsProps): React.ReactElement {
    const [services, setServices] = React.useState<ServiceCatalogItem[]>([]);
    const [availableItems, setAvailableItems] = React.useState<
        ServiceCatalogAvailableItem[]
    >([]);
    const [loading, setLoading] = React.useState<boolean>(true);
    const [error, setError] = React.useState<string>("");
    const [mutationError, setMutationError] = React.useState<string>("");
    const [loadingServiceOid, setLoadingServiceOid] = React.useState<
        string | null
    >(null);
    const [pendingChange, setPendingChange] = React.useState<{
        service: ServiceCatalogItem;
        enabled: boolean;
    } | null>(null);

    async function loadData(): Promise<void> {
        setLoading(true);
        setError("");
        try {
            const [loadedServices, loadedAvailableItems] = await Promise.all([
                getServiceCatalogItems(),
                getServiceCatalogAvailableItems(projectId),
            ]);
            setServices(loadedServices);
            setAvailableItems(loadedAvailableItems);
        } catch {
            setServices([]);
            setAvailableItems([]);
            setError(
                "Failed to load project service catalog services. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    React.useEffect(() => {
        void loadData();
        // projectId identifies the mounted Project Details page.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [projectId]);

    async function changeAvailability(): Promise<void> {
        if (pendingChange === null || loadingServiceOid !== null) {
            return;
        }

        const { service, enabled } = pendingChange;
        if (service._id === null) {
            setPendingChange(null);
            setMutationError(
                "This service has no identifier and cannot be changed."
            );
            return;
        }

        setLoadingServiceOid(service._id);
        setMutationError("");
        try {
            if (enabled) {
                const result = await createServiceCatalogAvailableItem({
                    project_oid: projectId,
                    service_catalog_item_oid: service._id,
                });
                if (result === null) {
                    throw new Error("Enable request failed.");
                }
                setAvailableItems((currentItems) => [...currentItems, result]);
            } else {
                const result = await deleteServiceCatalogAvailableItemByProject(
                    projectId,
                    service._id
                );
                if (!result) {
                    throw new Error("Disable request failed.");
                }
                setAvailableItems((currentItems) =>
                    currentItems.filter(
                        (item) => item.service_catalog_item_oid !== service._id
                    )
                );
            }
        } catch {
            setMutationError(
                `Failed to ${enabled ? "enable" : "disable"} ${service.name}. Please try again.`
            );
        } finally {
            setLoadingServiceOid(null);
            setPendingChange(null);
        }
    }

    const availableByServiceOid = new Map(
        availableItems.map((item) => [item.service_catalog_item_oid, item])
    );
    const sortedServices = [...services]
        .filter((service) => service._id !== null)
        .sort((serviceA, serviceB) =>
            serviceA.name.localeCompare(serviceB.name)
        );

    function ServiceIcon({
        service,
    }: {
        service: ServiceCatalogItem;
    }): React.ReactElement {
        if (service.image_url !== null) {
            return (
                <Box
                    component="img"
                    src={service.image_url}
                    alt=""
                    sx={{
                        width: 40,
                        height: 40,
                        objectFit: "contain",
                        borderRadius: 1,
                    }}
                />
            );
        }

        return (
            <Box
                sx={{
                    width: 40,
                    height: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    borderRadius: 1,
                    bgcolor: "action.hover",
                    color: "primary.main",
                }}
            >
                <NavigationItemIcon icon={service.icon} />
            </Box>
        );
    }

    return (
        <Accordion slotProps={{ transition: { timeout: 100 } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">Service catalog</Typography>
            </AccordionSummary>
            <AccordionDetails>
                {loading ? <LoadingBar /> : null}
                {!loading && error.length > 0 ? (
                    <Alert
                        severity="error"
                        sx={{ mt: 2 }}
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
                        {error}
                    </Alert>
                ) : null}
                {mutationError.length > 0 ? (
                    <Alert severity="error" sx={{ mt: loading ? 2 : 0 }}>
                        {mutationError}
                    </Alert>
                ) : null}
                {!loading && error.length === 0 ? (
                    <Stack
                        spacing={2}
                        sx={{
                            mt: mutationError.length > 0 ? 2 : 0,
                            maxHeight: 420,
                            overflowY: "auto",
                        }}
                    >
                        {sortedServices.length === 0 ? (
                            <Typography color="text.secondary">
                                No services have been configured.
                            </Typography>
                        ) : (
                            sortedServices.map((service, index) => {
                                const serviceOid = service._id as string;
                                const availableItem =
                                    availableByServiceOid.get(serviceOid);
                                const enabled = availableItem !== undefined;
                                const changing =
                                    loadingServiceOid === serviceOid;

                                return (
                                    <React.Fragment key={serviceOid}>
                                        {index > 0 ? <Divider /> : null}
                                        <Box
                                            sx={{
                                                display: "flex",
                                                gap: 2,
                                                alignItems: "flex-start",
                                                justifyContent: "space-between",
                                                flexWrap: "wrap",
                                            }}
                                        >
                                            <ServiceIcon service={service} />
                                            <Box sx={{ minWidth: 0, flex: 1 }}>
                                                <Typography variant="subtitle1">
                                                    {service.name}
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    {service.description}
                                                </Typography>
                                                {service.tags.length > 0 ? (
                                                    <Box
                                                        sx={{
                                                            display: "flex",
                                                            gap: 0.5,
                                                            flexWrap: "wrap",
                                                            mt: 1,
                                                        }}
                                                    >
                                                        {service.tags.map(
                                                            (tag: string) => (
                                                                <Chip
                                                                    key={tag}
                                                                    label={tag}
                                                                    size="small"
                                                                    variant="outlined"
                                                                />
                                                            )
                                                        )}
                                                    </Box>
                                                ) : null}
                                                {availableItem?.status ? (
                                                    <Chip
                                                        label={
                                                            availableItem.status
                                                        }
                                                        size="small"
                                                        sx={{ mt: 1 }}
                                                    />
                                                ) : null}
                                            </Box>
                                            <FormControlLabel
                                                label={
                                                    enabled
                                                        ? "Available"
                                                        : "Unavailable"
                                                }
                                                control={
                                                    <Switch
                                                        checked={enabled}
                                                        disabled={changing}
                                                        onChange={() => {
                                                            setPendingChange({
                                                                service,
                                                                enabled:
                                                                    !enabled,
                                                            });
                                                        }}
                                                        inputProps={{
                                                            "aria-label": `${service.name} availability`,
                                                        }}
                                                    />
                                                }
                                            />
                                        </Box>
                                    </React.Fragment>
                                );
                            })
                        )}
                    </Stack>
                ) : null}
            </AccordionDetails>
            <SystemStatusConfirmDialog
                open={pendingChange !== null}
                title={`${pendingChange?.enabled ? "Enable" : "Disable"} service`}
                description={
                    pendingChange?.enabled
                        ? "Are you sure you want to make this service available to all users in this project?"
                        : "by making this service unavailable, all users in this project will lose access"
                }
                actionLabel={pendingChange?.enabled ? "Enable" : "Disable"}
                onClose={() => {
                    if (loadingServiceOid === null) {
                        setPendingChange(null);
                    }
                }}
                onConfirm={() => {
                    void changeAvailability();
                }}
                closeDisabled={loadingServiceOid !== null}
                confirmDisabled={loadingServiceOid !== null}
                confirming={loadingServiceOid !== null}
            />
        </Accordion>
    );
}

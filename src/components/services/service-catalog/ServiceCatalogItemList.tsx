import React from "react";
import AddIcon from "@mui/icons-material/Add";
import {
    Box,
    Button,
    Chip,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";
import NavigationItemIcon from "../../NavigationItemIcon.tsx";
import ServiceCatalogItem from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";

interface ServiceCatalogItemListProps {
    services: ServiceCatalogItem[];
    onAdd: () => void;
    onEdit: (service: ServiceCatalogItem) => void;
}

export default function ServiceCatalogItemList({
    services,
    onAdd,
    onEdit,
}: ServiceCatalogItemListProps): React.ReactElement {
    const sortedServices: ServiceCatalogItem[] = [...services].sort(
        (serviceA, serviceB) => serviceA.name.localeCompare(serviceB.name)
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
        <Stack spacing={2}>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                alignItems={{ xs: "stretch", sm: "center" }}
                justifyContent="space-between"
            >
                <Box>
                    <Typography variant="h5">Services</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {sortedServices.length} configured service
                        {sortedServices.length === 1 ? "" : "s"}
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={onAdd}
                    sx={{ alignSelf: { xs: "stretch", sm: "auto" } }}
                >
                    Add Service
                </Button>
            </Stack>
            {sortedServices.length === 0 ? (
                <Typography color="text.secondary">
                    No services have been configured yet.
                </Typography>
            ) : (
                <TableContainer
                    component={Paper}
                    variant="outlined"
                    sx={{ overflowX: "auto" }}
                >
                    <Table
                        size="small"
                        aria-label="Service catalog items"
                        sx={{ minWidth: 700 }}
                    >
                        <TableHead>
                            <TableRow>
                                <TableCell>Service</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Tags</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sortedServices.map(
                                (
                                    service: ServiceCatalogItem,
                                    index: number
                                ) => (
                                    <TableRow
                                        key={
                                            service._id ??
                                            `${service.name}-${index}`
                                        }
                                    >
                                        <TableCell>
                                            <Stack
                                                direction="row"
                                                spacing={1.5}
                                                alignItems="center"
                                            >
                                                <ServiceIcon
                                                    service={service}
                                                />
                                                <Typography
                                                    variant="body2"
                                                    fontWeight={600}
                                                >
                                                    {service.name}
                                                </Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell sx={{ maxWidth: 360 }}>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{
                                                    display: "-webkit-box",
                                                    overflow: "hidden",
                                                    WebkitBoxOrient: "vertical",
                                                    WebkitLineClamp: 2,
                                                }}
                                            >
                                                {service.description}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            {service.tags.length === 0 ? (
                                                "-"
                                            ) : (
                                                <Box
                                                    sx={{
                                                        display: "flex",
                                                        gap: 0.5,
                                                        flexWrap: "wrap",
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
                                            )}
                                        </TableCell>
                                        <TableCell align="right">
                                            <Button
                                                size="small"
                                                variant="contained"
                                                onClick={() => onEdit(service)}
                                            >
                                                Edit
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </Stack>
    );
}

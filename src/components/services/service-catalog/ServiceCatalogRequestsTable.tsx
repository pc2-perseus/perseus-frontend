import React from "react";
import { Link } from "react-router-dom";
import {
    Box,
    Button,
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
import Person from "../../../interfaces/Person.ts";
import Project from "../../../interfaces/Project.ts";
import ServiceCatalogItem from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogRequest from "../../../interfaces/serviceCatalog/ServiceCatalogRequest.ts";
import personFullName from "../../../utils/personFullName.ts";

interface ServiceCatalogRequestsTableProps {
    requests: ServiceCatalogRequest[];
    servicesByOid: Map<string, ServiceCatalogItem>;
    projectsByOid: Record<string, Project | null>;
    personsByOid: Record<string, Person | null>;
    actionLoadingRequestOid: string | null;
    onApprove: (request: ServiceCatalogRequest) => void;
    onReject: (request: ServiceCatalogRequest) => void;
}

export default function ServiceCatalogRequestsTable({
    requests,
    servicesByOid,
    projectsByOid,
    personsByOid,
    actionLoadingRequestOid,
    onApprove,
    onReject,
}: ServiceCatalogRequestsTableProps): React.ReactElement {
    return (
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
                aria-label="Open HPC-center service catalog requests"
                sx={{
                    width: "100%",
                    minWidth: { xs: 620, sm: 700, md: 760 },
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
                        <TableCell sx={{ minWidth: 160 }}>
                            Requested service
                        </TableCell>
                        <TableCell sx={{ minWidth: 110 }}>Project</TableCell>
                        <TableCell sx={{ minWidth: 140 }}>
                            Compute project ID
                        </TableCell>
                        <TableCell sx={{ minWidth: 170 }}>User</TableCell>
                        <TableCell align="right" sx={{ minWidth: 150 }}>
                            Actions
                        </TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {requests.map(
                        (request: ServiceCatalogRequest, index: number) => {
                            const service = servicesByOid.get(
                                request.service_catalog_item_oid
                            );
                            const project = projectsByOid[request.project_oid];
                            const person =
                                request.person_oid === null
                                    ? null
                                    : personsByOid[request.person_oid];
                            const isSubmitting =
                                request._id !== null &&
                                actionLoadingRequestOid === request._id;

                            return (
                                <TableRow
                                    key={
                                        request._id ??
                                        `${request.project_oid}-${request.service_catalog_item_oid}-${index}`
                                    }
                                >
                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            fontWeight={600}
                                            sx={{
                                                lineHeight: 1.4,
                                                wordBreak: "break-word",
                                            }}
                                        >
                                            {service?.name ??
                                                "Unavailable service"}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        {project === undefined ||
                                        project === null ||
                                        project._id === null ||
                                        project.abbreviation === null ? (
                                            "-"
                                        ) : (
                                            <Link
                                                to={`/ProjectSearch/${project._id}`}
                                                style={{
                                                    color: "inherit",
                                                    wordBreak: "break-word",
                                                }}
                                            >
                                                {project.abbreviation}
                                            </Link>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Typography
                                            variant="body2"
                                            sx={{ lineHeight: 1.4 }}
                                        >
                                            {request.compute_project_id}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        {request.person_oid === null ? (
                                            <Typography
                                                variant="body2"
                                                sx={{ lineHeight: 1.4 }}
                                            >
                                                All users
                                            </Typography>
                                        ) : person === undefined ||
                                          person === null ||
                                          person._id === null ? (
                                            "-"
                                        ) : (
                                            <Link
                                                to={`/PersonSearch/${person._id}`}
                                                style={{
                                                    color: "inherit",
                                                    display: "block",
                                                    wordBreak: "break-word",
                                                }}
                                            >
                                                <Stack spacing={0.25}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{ lineHeight: 1.4 }}
                                                    >
                                                        {personFullName(person)}
                                                    </Typography>
                                                    {person.username !==
                                                    null ? (
                                                        <Typography
                                                            variant="caption"
                                                            color="text.secondary"
                                                            sx={{
                                                                lineHeight: 1.4,
                                                                wordBreak:
                                                                    "break-word",
                                                            }}
                                                        >
                                                            {person.username}
                                                        </Typography>
                                                    ) : null}
                                                </Stack>
                                            </Link>
                                        )}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Box
                                            sx={{
                                                display: "flex",
                                                flexDirection: {
                                                    xs: "column",
                                                    sm: "row",
                                                },
                                                alignItems: {
                                                    xs: "stretch",
                                                    sm: "center",
                                                },
                                                justifyContent: "flex-end",
                                                gap: 1,
                                                flexWrap: "wrap",
                                            }}
                                        >
                                            <Button
                                                size="small"
                                                variant="contained"
                                                disabled={
                                                    isSubmitting ||
                                                    actionLoadingRequestOid !==
                                                        null
                                                }
                                                onClick={() =>
                                                    onApprove(request)
                                                }
                                                sx={{
                                                    minWidth: 0,
                                                    px: { xs: 1.25, sm: 1.5 },
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Approve
                                            </Button>
                                            <Button
                                                size="small"
                                                variant="contained"
                                                color="error"
                                                disabled={
                                                    isSubmitting ||
                                                    actionLoadingRequestOid !==
                                                        null
                                                }
                                                onClick={() =>
                                                    onReject(request)
                                                }
                                                sx={{
                                                    minWidth: 0,
                                                    px: { xs: 1.25, sm: 1.5 },
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Reject
                                            </Button>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            );
                        }
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

import React from "react";

import { Box, Button, Chip, Paper, Stack, Typography } from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";

import Cluster from "../../../interfaces/Cluster.ts";
import Resource from "../../../interfaces/Resource.ts";
import Limit from "../../../interfaces/Limit.ts";

import getResourceManagerData from "../../../api/getResourceManagerData.ts";
import postCluster from "../../../api/postCluster.ts";
import postResource from "../../../api/postResource.ts";
import postLimit from "../../../api/postLimit.ts";

import LoadingBar from "../../LoadingBar.tsx";
import SearchBar from "../../SearchBar.tsx";

import ResourceTree from "./ResourceTree.tsx";
import ClusterDialog from "./ClusterDialog.tsx";
import ResourceDialog from "./ResourceDialog.tsx";
import LimitDialog from "./LimitDialog.tsx";

export default function ResourceManager(): React.ReactElement {
    const [loading, setLoading] = React.useState<boolean>(true);

    const [clusters, setClusters] = React.useState<Cluster[]>([]);

    const [resources, setResources] = React.useState<Resource[]>([]);

    const [limits, setLimits] = React.useState<Limit[]>([]);

    const [clusterEdit, setClusterEdit] = React.useState<Cluster | null>(null);

    const [resourceEdit, setResourceEdit] = React.useState<Resource | null>(
        null
    );

    const [limitEdit, setLimitEdit] = React.useState<Limit | null>(null);

    const [searchFilter, setSearchFilter] = React.useState("");

    async function reloadData(): Promise<void> {
        const response = await getResourceManagerData();

        setClusters(response.clusters);
        setResources(response.resources);
        setLimits(response.limits);
    }

    React.useEffect(() => {
        reloadData().finally(() => {
            setLoading(false);
        });
    }, []);

    async function editCluster(cluster: Cluster): Promise<void> {
        setLoading(true);

        try {
            const result = await postCluster(cluster);

            if (result) {
                await reloadData();
                setClusterEdit(null);
            }
        } finally {
            setLoading(false);
        }
    }

    async function editResource(resource: Resource): Promise<void> {
        setLoading(true);

        try {
            const result = await postResource(resource);

            if (result) {
                await reloadData();
                setResourceEdit(null);
            }
        } finally {
            setLoading(false);
        }
    }

    async function editLimit(limit: Limit): Promise<void> {
        setLoading(true);

        try {
            const result = await postLimit(limit);

            if (result) {
                await reloadData();
                setLimitEdit(null);
            }
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return <LoadingBar />;
    }

    const filteredClusters = clusters
        .filter((cluster) => cluster.name.toLowerCase().includes(searchFilter))
        .sort((a, b) => Number(b.is_active) - Number(a.is_active));

    const filteredLimits = limits.filter((limit) =>
        limit.name.toLowerCase().includes(searchFilter)
    );

    return (
        <Box>
            <SearchBar
                onSearch={(value) => setSearchFilter(value.toLowerCase())}
                actionTitle="Add cluster"
                actionIcon={<AddIcon />}
                onAction={() =>
                    setClusterEdit({
                        id: "",
                        name: "",
                        is_active: true,
                    })
                }
            />

            <Stack spacing={1} sx={{ mt: 2 }}>
                {filteredClusters.map((cluster) => (
                    <Paper elevation={16} sx={{ p: 2 }} key={cluster.id}>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography
                                variant="h5"
                                component="span"
                                gutterBottom
                            >
                                {cluster.name}
                            </Typography>

                            {!cluster.is_active && (
                                <Chip label="Inactive" size="small" />
                            )}
                        </Stack>

                        <Button
                            variant="contained"
                            size="small"
                            onClick={() =>
                                setClusterEdit({
                                    ...cluster,
                                })
                            }
                            sx={{ float: "right" }}
                        >
                            <EditIcon />
                        </Button>

                        <Button
                            variant="contained"
                            size="small"
                            onClick={() =>
                                setResourceEdit({
                                    id: "",
                                    cluster_id: cluster.id,
                                    name: "",
                                    display_unit: null,
                                    display_unit_factor: 1,
                                    resource_type: "cumulative",
                                    parent_oid: null,
                                    default_partitions: [],
                                    trackable_resources: [],
                                    minimum: null,
                                    maximum: null,
                                    default_value: null,
                                })
                            }
                            sx={{
                                float: "right",
                                mx: 1,
                            }}
                        >
                            <AddIcon />
                        </Button>

                        <ResourceTree
                            resources={resources}
                            clusterId={cluster.id}
                            onResourceEdit={(resource) =>
                                setResourceEdit({
                                    ...resource,
                                })
                            }
                        />
                    </Paper>
                ))}

                {filteredLimits.length > 0 && (
                    <Paper elevation={16} sx={{ p: 2 }}>
                        <Typography variant="h5" component="span" gutterBottom>
                            Limits
                        </Typography>

                        <Button
                            variant="contained"
                            size="small"
                            onClick={() =>
                                setLimitEdit({
                                    id: "",
                                    name: "",
                                    display_unit: null,
                                    display_unit_factor: 1,
                                })
                            }
                            sx={{ float: "right" }}
                        >
                            <AddIcon />
                        </Button>

                        {filteredLimits.map((limit) => (
                            <Button
                                key={limit.id}
                                fullWidth
                                sx={{
                                    justifyContent: "flex-start",
                                    mt: 1,
                                }}
                                onClick={() =>
                                    setLimitEdit({
                                        ...limit,
                                    })
                                }
                            >
                                {limit.name}
                            </Button>
                        ))}
                    </Paper>
                )}
            </Stack>

            <ClusterDialog
                cluster={clusterEdit}
                onClose={() => setClusterEdit(null)}
                onSubmit={editCluster}
            />

            <ResourceDialog
                resource={resourceEdit}
                resources={resources}
                onClose={() => setResourceEdit(null)}
                onSubmit={editResource}
            />

            <LimitDialog
                limit={limitEdit}
                onClose={() => setLimitEdit(null)}
                onSubmit={editLimit}
            />
        </Box>
    );
}

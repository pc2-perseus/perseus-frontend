import React from "react";
import { List, ListItemButton, ListItemText } from "@mui/material";

import Resource from "../../../interfaces/Resource.ts";
import { flattenResourceTree } from "./resourceUtils.ts";

interface ResourceTreeProps {
    resources: Resource[];
    clusterId: string;
    onResourceEdit: (resource: Resource) => void;
}

export default function ResourceTree({
    resources,
    clusterId,
    onResourceEdit,
}: ResourceTreeProps): React.ReactElement {
    const clusterResources = resources.filter(
        (resource) => resource.cluster_id === clusterId
    );

    const rootResources = clusterResources.filter(
        (resource) =>
            resource.parent_oid === null ||
            !clusterResources.some(
                (parent) => parent._id === resource.parent_oid
            )
    );

    const flattenedResources = flattenResourceTree(
        clusterResources,
        rootResources,
        0
    );

    return (
        <List sx={{ mt: 2, py: 0 }}>
            {flattenedResources.map(({ resource, depth }) => (
                <ListItemButton
                    key={resource._id}
                    sx={{
                        pl: 2 + depth * 2,
                    }}
                    onClick={() => onResourceEdit(resource)}
                >
                    <ListItemText primary={resource.name} />
                </ListItemButton>
            ))}
        </List>
    );
}

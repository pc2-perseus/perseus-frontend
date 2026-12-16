// React imports
import React from "react";

// MUI imports
import {
    Collapse,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Theme,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material";

// Icon imports
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

// Custom imports
import ResourceValue from "../../../../interfaces/ResourceValue.ts";
import LimitValue from "../../../../interfaces/LimitValue.ts";
import Cluster from "../../../../interfaces/Cluster.ts";
import Resource from "../../../../interfaces/Resource.ts";
import Limit from "../../../../interfaces/Limit.ts";
import ComputeProjectResourceRow from "./ComputeProjectResourceRow.tsx";
import ComputeProjectLimitRow from "./ComputeProjectLimitRow.tsx";
import ResourceValueOverwrite from "../../../../interfaces/ResourceValueOverwrite.ts";
import LimitValueOverwrite from "../../../../interfaces/LimitValueOverwrite.ts";
import ResourcePriority from "../../../../interfaces/ResourcePriority.ts";
import {
    buildResourceTree,
    isDescendantOfAnyResource,
    ResourceTreeNode,
} from "../../../../utils/resourceTree.ts";
import limitMatch from "../../../../utils/limitMatch.ts";

export default function ComputeProjectPhaseRow({
    phase,
    grantedResources,
    usedResources,
    grantedLimits,
    isLast,
    clusters,
    resources,
    limits,
    priorities,
    onResourceBlock,
    onResourceUnblock,
    onResourceOverwriteAdd,
    onResourceOverwriteEdit,
    onLimitOverwriteAdd,
    onLimitOverwriteEdit,
    showOverrideActions,
}: {
    phase: string;
    grantedResources: ResourceValue[];
    usedResources:
        { resourceId: string; value: number; max: number }[] | null | undefined;
    grantedLimits: LimitValue[];
    isLast: boolean;
    clusters: Cluster[];
    resources: Resource[];
    limits: Limit[];
    priorities: ResourcePriority[];
    onResourceBlock: (resourceValue: ResourceValue) => void;
    onResourceUnblock: (resourceValue: ResourceValue) => void;
    onResourceOverwriteAdd: (
        resourceValue: ResourceValue,
        overwrite: ResourceValueOverwrite
    ) => void;
    onResourceOverwriteEdit: (
        resourceValue: ResourceValue,
        overwrite: ResourceValueOverwrite
    ) => void;
    onLimitOverwriteAdd: (
        limitValue: LimitValue,
        overwrite: LimitValueOverwrite
    ) => void;
    onLimitOverwriteEdit: (
        limitValue: LimitValue,
        overwrite: LimitValueOverwrite
    ) => void;
    showOverrideActions: boolean;
}): React.ReactElement {
    const phaseSplit: string[] = phase.split("-");
    const [showPhase, setShowPhase] = React.useState<boolean>(
        new Date(Number(phaseSplit[0])).valueOf() <= Date.now() &&
            Date.now() <= new Date(Number(phaseSplit[1])).valueOf()
    );

    const theme: Theme = useTheme();

    const grantedResourceIds: string[] = grantedResources.map(
        (rv: ResourceValue) => rv.resource_id
    );
    const usedDescendantResourceIds: string[] = (usedResources ?? [])
        .filter(
            (entry) =>
                (entry.value !== 0 || entry.max !== 0) &&
                isDescendantOfAnyResource(
                    entry.resourceId,
                    grantedResourceIds,
                    resources
                )
        )
        .map((entry) => entry.resourceId);

    // Include granted resources and phase-used descendants of those grants.
    const resourceTree: ResourceTreeNode[] = buildResourceTree(
        [...new Set([...grantedResourceIds, ...usedDescendantResourceIds])],
        resources,
        clusters
    );

    grantedLimits.sort((lv1: LimitValue, lv2: LimitValue): number => {
        const l1: Limit | undefined = limitMatch(lv1, limits);
        const l2: Limit | undefined = limitMatch(lv2, limits);

        if (l1 === undefined && l2 !== undefined) {
            return -1;
        } else if (l1 !== undefined && l2 === undefined) {
            return 1;
        } else if (l1 !== undefined && l2 !== undefined) {
            return l1.name.localeCompare(l2.name);
        }
        return lv1.limit_id.localeCompare(lv2.limit_id);
    });

    return (
        <>
            <TableRow
                sx={{
                    backgroundColor: theme.palette.action.hover,
                    cursor: "pointer",
                }}
                onClick={() => setShowPhase(!showPhase)}
            >
                <TableCell
                    sx={{
                        borderBottom: "none",
                    }}
                >
                    <Typography
                        variant="caption"
                        component="div"
                        sx={{
                            opacity: 0.6,
                            alignSelf: "flex-start",
                        }}
                    >
                        {new Date(Number(phaseSplit[0])).toUTCString()} -{" "}
                        {new Date(Number(phaseSplit[1])).toUTCString()}
                    </Typography>
                </TableCell>
                <TableCell sx={{ borderBottom: "none" }}>
                    <IconButton
                        size="small"
                        onClick={() => setShowPhase(!showPhase)}
                        sx={{
                            float: "right",
                            height: "24px",
                            width: "24px",
                        }}
                    >
                        {showPhase ? (
                            <KeyboardArrowUpIcon />
                        ) : (
                            <KeyboardArrowDownIcon />
                        )}
                    </IconButton>
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell
                    colSpan={2}
                    sx={{ p: 0, borderBottom: isLast ? "none" : undefined }}
                >
                    <Collapse in={showPhase}>
                        <TableContainer
                            sx={{
                                width: "100%",
                                overflowX: "auto",
                                WebkitOverflowScrolling: "touch",
                            }}
                        >
                            <Table sx={{ minWidth: 720 }} size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell />
                                        <TableCell>Resource / Limit</TableCell>
                                        <TableCell>Cluster</TableCell>
                                        <TableCell>Priority</TableCell>
                                        <TableCell>Granted</TableCell>
                                        <TableCell>
                                            <span>
                                                Used (resource + descendants)
                                                <Tooltip title="Each row includes usage from that resource and all its descendants, including its own usage. Parent and child rows overlap, so don't add their totals together.">
                                                    <InfoOutlinedIcon
                                                        fontSize="small"
                                                        sx={{
                                                            ml: 0.5,
                                                            fontSize: "16px",
                                                            verticalAlign:
                                                                "middle",
                                                        }}
                                                    />
                                                </Tooltip>
                                            </span>
                                        </TableCell>
                                        <TableCell />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {resourceTree.map(
                                        (
                                            node: ResourceTreeNode,
                                            index2: number
                                        ) => {
                                            return (
                                                <ComputeProjectResourceRow
                                                    node={node}
                                                    depth={0}
                                                    resources={resources}
                                                    clusters={clusters}
                                                    priorities={priorities}
                                                    grantedResources={
                                                        grantedResources
                                                    }
                                                    usedResources={
                                                        usedResources
                                                    }
                                                    isLast={
                                                        index2 + 1 >=
                                                            resourceTree.length &&
                                                        grantedLimits.length ===
                                                            0
                                                    }
                                                    onResourceBlock={
                                                        onResourceBlock
                                                    }
                                                    onResourceUnblock={
                                                        onResourceUnblock
                                                    }
                                                    onResourceOverwriteAdd={
                                                        onResourceOverwriteAdd
                                                    }
                                                    onResourceOverwriteEdit={
                                                        onResourceOverwriteEdit
                                                    }
                                                    showOverrideActions={
                                                        showOverrideActions
                                                    }
                                                    key={node.resourceId}
                                                />
                                            );
                                        }
                                    )}
                                    {grantedResources.length > 0 &&
                                    grantedLimits.length > 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} />
                                        </TableRow>
                                    ) : (
                                        ""
                                    )}
                                    {grantedLimits.map(
                                        (
                                            limitValue: LimitValue,
                                            index2: number
                                        ) => {
                                            return (
                                                <ComputeProjectLimitRow
                                                    limit={limitMatch(
                                                        limitValue,
                                                        limits
                                                    )}
                                                    grantedLimitValue={
                                                        limitValue
                                                    }
                                                    onLimitOverwriteAdd={
                                                        onLimitOverwriteAdd
                                                    }
                                                    onLimitOverwriteEdit={
                                                        onLimitOverwriteEdit
                                                    }
                                                    showOverrideActions={
                                                        showOverrideActions
                                                    }
                                                    isLast={
                                                        index2 + 1 >=
                                                        grantedLimits.length
                                                    }
                                                    key={index2}
                                                />
                                            );
                                        }
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
}

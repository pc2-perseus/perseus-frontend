import React from "react";
import {
    Box,
    Button,
    Card,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableFooter,
    TableHead,
    TablePagination,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import WorkflowSubscription from "../../../../interfaces/WorkflowSubscription.ts";
import WorkflowSubscriptionRow from "./WorkflowSubscriptionRow.tsx";
import DeleteDialog from "./DeleteDialog.tsx";
import EditDialog from "./EditDialog.tsx";
import Workflow from "../../../../interfaces/Workflow.ts";
import WorkflowExecution from "../../../../interfaces/WorkflowExecution.ts";
import getWorkflows from "../../../../api/workflow-manager/getWorkflows.ts";
import getWorkflowSubscriptions from "../../../../api/workflow-manager/getWorkflowSubscriptions.ts";
import getWorkflowExecutions from "../../../../api/workflow-manager/getWorkflowExecutions.ts";

export default function WorkflowSubscriptions({
    projectId,
}: {
    projectId: string;
}): React.ReactElement {
    // Defines if the user is allowed to fetch the data
    const [allowedToView, setAllowedToView] = React.useState<boolean>(false);

    // Defines if the user will see functionalities like add / delete subscription
    const [allowedToUpdate, setAllowedToUpdate] =
        React.useState<boolean>(false);

    // The workflow subscriptions for the given project (current page)
    const [subscriptions, setSubscriptions] = React.useState<
        WorkflowSubscription[]
    >([]);

    // The total amount of subscriptions
    const [totalSubscriptions, setTotalSubscriptions] =
        React.useState<number>(0);

    // Save subscriptions for editing / deleting
    const [subscriptionToEdit, setSubscriptionToEdit] =
        React.useState<WorkflowSubscription | null>(null);
    const [subscriptionToDelete, setSubscriptionToDelete] =
        React.useState<WorkflowSubscription | null>(null);

    // All workflows for editing subscriptions
    const [workflows, setWorkflows] = React.useState<Workflow[]>([]);

    // All executions for the project (used to derive last execution / totals per row)
    const [executions, setExecutions] = React.useState<
        WorkflowExecution[] | null
    >(null);

    // Workflow_oids the project already has a subscription for (across all
    // pages), used to exclude them from the "add subscription" workflow picker
    const [subscribedWorkflowOids, setSubscribedWorkflowOids] = React.useState<
        Set<string>
    >(new Set());

    // Pagination state
    const [page, setPage] = React.useState<number>(0);
    const pageSize = 10;

    // If the component is currently loading data
    const [loading, setLoading] = React.useState<boolean>(true);

    // If the last attempt to load the page failed
    const [loadError, setLoadError] = React.useState<boolean>(false);

    /**
     * Finds a workflow based on the OID
     */
    function getWorkflow(workflow_oid: string): Workflow | null {
        for (let i: number = 0; i < workflows.length; i++) {
            if (workflows[i]._id === workflow_oid) {
                return workflows[i];
            }
        }
        return null;
    }

    /**
     * Loads the permission data
     */
    const loadGeneralData = React.useCallback(() => {
        // No /service/WorkflowManager/check endpoint exists in the backend yet,
        // so these stay hardcoded until one is added.
        setAllowedToView(true);
        setAllowedToUpdate(true);
        getWorkflows().then(setWorkflows);
        getWorkflowExecutions(projectId).then(setExecutions);
    }, [projectId]);

    React.useEffect(() => {
        loadGeneralData();
    }, [loadGeneralData]);

    const loadPage = React.useCallback(async () => {
        setLoading(true);
        setLoadError(false);
        try {
            const [pageResult, allSubscriptions] = await Promise.all([
                getWorkflowSubscriptions(projectId, page, pageSize),
                // Fetched separately (not paginated) so the "add subscription"
                // workflow picker can exclude every already-subscribed workflow,
                // not just the ones on the current page
                getWorkflowSubscriptions(projectId, 0, 1000),
            ]);
            setSubscriptions(pageResult);
            setTotalSubscriptions(
                pageResult.length < pageSize
                    ? page * pageSize + pageResult.length
                    : -1 // Unknown total (MUI TablePagination "more than" mode)
            );
            setSubscribedWorkflowOids(
                new Set(allSubscriptions.map((s) => s.workflow_oid))
            );
        } catch {
            setLoadError(true);
        } finally {
            setLoading(false);
        }
    }, [projectId, page, pageSize]);

    React.useEffect(() => {
        loadPage();
    }, [loadPage]);

    if (!allowedToView) {
        return <></>;
    }

    return (
        <Card variant="outlined" sx={{ my: 2 }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    pl: 2,
                    pr: 1,
                    py: 1,
                }}
            >
                <Typography variant="h5">Workflow subscriptions</Typography>
                {allowedToUpdate && (
                    <Tooltip title="Add workflow subscription" placement="top">
                        <Button
                            size="small"
                            sx={{
                                minWidth: "2.25em",
                                maxWidth: "2.25em",
                            }}
                            onClick={() =>
                                setSubscriptionToEdit({
                                    _id: null,
                                    enabled: true,
                                    workflow_oid: "",
                                    project_oid: projectId,
                                    start: null,
                                    end: null,
                                    number_of_executions: 0,
                                })
                            }
                        >
                            <AddIcon fontSize="small" />
                        </Button>
                    </Tooltip>
                )}
            </Box>
            <TableContainer
                sx={{
                    overflowX: "auto",
                    WebkitOverflowScrolling: "touch",
                }}
            >
                <Table sx={{ width: "100%" }} size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Enabled</TableCell>
                            <TableCell>Workflow</TableCell>
                            <TableCell>not before</TableCell>
                            <TableCell>not after</TableCell>
                            <TableCell># of executions</TableCell>
                            <TableCell>last execution</TableCell>
                            <TableCell>current cooldown</TableCell>
                            <TableCell>executions left</TableCell>
                            <TableCell />
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            [...Array(10).keys()].map((i: number) => (
                                <TableRow key={i}>
                                    {[...Array(9).keys()].map((j: number) => (
                                        <TableCell key={j}>
                                            <Skeleton variant="text" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : loadError ? (
                            <TableRow>
                                <TableCell colSpan={9}>
                                    <Box
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            gap: 1,
                                            py: 2,
                                        }}
                                    >
                                        <Typography color="error">
                                            Failed to load workflow
                                            subscriptions.
                                        </Typography>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            onClick={() => loadPage()}
                                        >
                                            Retry
                                        </Button>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ) : (
                            [...subscriptions]
                                .sort((a, b) =>
                                    (
                                        getWorkflow(a.workflow_oid)?.name ?? ""
                                    ).localeCompare(
                                        getWorkflow(b.workflow_oid)?.name ?? ""
                                    )
                                )
                                .map((subscription: WorkflowSubscription) => (
                                    <WorkflowSubscriptionRow
                                        workflowSubscription={subscription}
                                        workflow={getWorkflow(
                                            subscription.workflow_oid
                                        )}
                                        executions={executions}
                                        allowedToUpdate={allowedToUpdate}
                                        handleEdit={setSubscriptionToEdit}
                                        handleDelete={setSubscriptionToDelete}
                                        key={subscription._id}
                                    />
                                ))
                        )}
                    </TableBody>
                    <TableFooter>
                        <TableRow
                            sx={{
                                "& td": {
                                    borderBottom: "none",
                                },
                            }}
                        >
                            <TablePagination
                                count={totalSubscriptions}
                                page={page}
                                rowsPerPage={pageSize}
                                rowsPerPageOptions={[pageSize]}
                                onPageChange={(_, newPage: number) => {
                                    setPage(newPage);
                                }}
                            />
                        </TableRow>
                    </TableFooter>
                </Table>
            </TableContainer>
            <DeleteDialog
                subscriptionToDelete={subscriptionToDelete}
                setSubscriptionToDelete={setSubscriptionToDelete}
                initializeLoading={() => setLoading(true)}
                reloadData={loadPage}
            />
            <EditDialog
                subscription={subscriptionToEdit}
                setSubscription={setSubscriptionToEdit}
                workflows={workflows}
                subscribedWorkflowOids={subscribedWorkflowOids}
                initializeLoading={() => setLoading(true)}
                reloadData={loadPage}
            />
        </Card>
    );
}

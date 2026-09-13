export default interface WorkflowExecution {
    _id: string | null;
    project_oid: string;
    workflow_oid: string;
    executed: string;
    status: "running" | "success" | "failed";
    error: string | null;
    failed_action_index: number | null;
}

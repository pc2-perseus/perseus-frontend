export default interface WorkflowSubscription {
    _id: string | null;
    project_oid: string;
    workflow_oid: string;
    enabled: boolean;
    start: string | null;
    end: string | null;
    number_of_executions: number;
}

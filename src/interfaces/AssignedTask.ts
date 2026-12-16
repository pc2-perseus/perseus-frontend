export default interface AssignedTask {
    id: string;
    state_id: string;
    title: string;
    project_id: string;
    project_type: string | null;
    assignee: string | null;
    created: string | null;
    due: string | null;
}

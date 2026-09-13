export default interface WorkflowCondition {
    expression: string;
    logical_operation: "and" | "or";
}

export interface WorkflowTriggerEvent {
    id?: string;
    type: "event";
    event: string;
}

export interface WorkflowTriggerTime {
    id?: string;
    type: "time";
    cron_schedule_expression: string;
}

export type WorkflowTrigger = WorkflowTriggerEvent | WorkflowTriggerTime;

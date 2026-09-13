import WorkflowCondition from "../../interfaces/WorkflowCondition.ts";
import { WorkflowAction } from "../../interfaces/WorkflowAction.ts";
import { WorkflowTrigger } from "../../interfaces/WorkflowTrigger.ts";
import Workflow from "../../interfaces/Workflow.ts";

export interface WorkflowPayload {
    name: string;
    description: string;
    tags: string[];
    cooldown: number;
    repetitions: number | null;
    triggers: WorkflowTrigger[];
    conditions: WorkflowCondition[] | null;
    actions: WorkflowAction[] | null;
}

export function stripId<T extends { id?: string }>(item: T): T {
    const copy: T = { ...item };
    delete copy.id;
    return copy;
}

/**
 * Builds the request payload for the create / update workflow endpoints by
 * stripping response-only identifiers (the workflow's `_id` and each
 * trigger's / action's `id`) which the backend doesn't accept in the body.
 */
export function toWorkflowPayload(workflow: Workflow): WorkflowPayload {
    return {
        name: workflow.name,
        description: workflow.description,
        tags: workflow.tags,
        cooldown: workflow.cooldown,
        repetitions: workflow.repetitions,
        triggers: workflow.triggers.map(stripId) as WorkflowTrigger[],
        conditions: workflow.conditions,
        actions:
            workflow.actions === null
                ? null
                : (workflow.actions.map(stripId) as WorkflowAction[]),
    };
}

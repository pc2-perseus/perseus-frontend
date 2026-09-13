import WorkflowCondition from "./WorkflowCondition.ts";
import { WorkflowAction } from "./WorkflowAction.ts";
import { WorkflowTrigger } from "./WorkflowTrigger.ts";

export default interface Workflow {
    _id: string | null;
    name: string;
    description: string;
    tags: string[];
    triggers: WorkflowTrigger[];
    conditions: WorkflowCondition[] | null;
    actions: WorkflowAction[] | null;
    cooldown: number;
    repetitions: number | null;
}

import Person from "./Person.ts";

export interface WorkflowActionEventTrigger {
    id?: string;
    type: "event_trigger";
    event_name: string;
    payload: { [key: string]: unknown } | null;
}

export interface WorkflowActionSendEmail {
    id?: string;
    type: "send_email";
    recipient: "PI" | "PC" | Person | string;
    subject: string;
    content: string;
    cta_button_text: string | null;
    cta_button_url: string | null;
}

export type WorkflowAction =
    WorkflowActionEventTrigger | WorkflowActionSendEmail;

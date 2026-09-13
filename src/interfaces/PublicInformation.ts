import DatabaseItem from "./DatabaseItem.ts";

export default interface PublicInformation extends DatabaseItem {
    approval: boolean;
    rejection_reason: string | null;
    title: string;
    description: string;
    links: string[];
}

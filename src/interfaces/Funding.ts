import DatabaseItem from "./DatabaseItem.ts";

export default interface Funding extends DatabaseItem {
    agency: string;
    identifier: string;
}

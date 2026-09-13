export interface ProjectEditField {
    id: string;
    name: string;
    value: string;
    options?: string[];
}

export interface ProjectEditSelectable {
    id: string;
    name: string;
    value: { label: string; value: string };
    options: { label: string; value: string }[];
}

export interface ProjectEditAddable {
    id: string;
    name: string;
    values: { label: string; value: string }[];
    options: { label: string; value: string }[];
}

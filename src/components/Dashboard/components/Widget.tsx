// MUI imports
import { Paper } from "@mui/material";
import type { JSX } from "react";
import * as React from "react";

export interface WidgetContent {
    id: string;
    dataSnackId?: string;
    projectId?: string;
    projectName?: string;
    category?: string;
    name: string;
    description: string;
    content: (data: any) => JSX.Element;
}

export interface WidgetConfig {
    id: string;
    dataSnackId?: string;
    projectId?: string;
    show: boolean;
    position: {
        row: number;
        column: number;
        level: number;
    };
    width: number;
    data: any;
}

export type DashboardWidgetAdapterProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;
    visible?: boolean;
    component?: React.ReactNode;
    children?: React.ReactNode;
};

type InternalWidgetProps = {
    content: WidgetContent;
    config: WidgetConfig;
};

type WidgetProps = InternalWidgetProps | DashboardWidgetAdapterProps;

function isInternalWidgetProps(
    props: WidgetProps
): props is InternalWidgetProps {
    return "content" in props && "config" in props;
}

/**
 * Creates a Widget component based on the provided content and config.
 *
 * @param {Object} options - The options object.
 * @param {WidgetContent} options.content - The content to be rendered within the Widget.
 * @param {WidgetConfig} options.config - The configuration object for the Widget.
 *
 * @returns {JSX.Element} - The created Widget component.
 */
const Widget: React.FC<WidgetProps> & {
    __asDashboardWidget?: (p: DashboardWidgetAdapterProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        visible?: boolean;
        component: React.ReactNode;
    };
} = (props) => {
    if (!isInternalWidgetProps(props)) {
        return null;
    }

    const { content, config } = props;

    return (
        <Paper
            elevation={2}
            sx={{
                p: 3,
                pb: 5,
                height: "100%",
                width: "100%",
            }}
            className="data-snack"
        >
            {content.content(config.data)}
        </Paper>
    );
};

Widget.__asDashboardWidget = (props) => {
    const component =
        typeof props.component !== "undefined"
            ? props.component
            : props.children;

    return {
        id: props.id,
        name: props.name,
        description: props.description,
        category: props.category ?? "General",
        visible: props.visible ?? true,
        component,
    };
};

export default Widget;

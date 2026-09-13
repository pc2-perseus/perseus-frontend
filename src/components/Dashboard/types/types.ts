import { PositionType } from "./PositionType";
import type { WidgetContent, WidgetConfig } from "../components/Widget";

export type DefaultWidgetPosition = {
    widgetId: string; // must match <Widget id="...">
    row: number;
    column: number;
    level: number;
    width?: number; // default 12
    show?: boolean; // default true
};

// Re-export to make imports nicer in this feature folder
export { PositionType };
export type { WidgetContent, WidgetConfig };
export const drawerWidth: number = 260;

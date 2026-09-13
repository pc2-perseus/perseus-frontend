import type { DefaultWidgetPosition } from "./types/types";

export const sampleTableHeaders: string[] = [
    "Header1",
    "Header2",
    "Header3",
    "Header4",
    "Header5",
    "Header6",
    "Header7",
    "Header8",
    "Header9",
    "Header10",
];

export const sampleTableData: (string | number)[][] = [
    [
        "R1C1",
        "R1C2",
        "R1C3",
        "R1C4",
        "R1C5",
        "R1C6",
        "R1C7",
        "R1C8",
        "R1C9",
        "R1C10",
    ],
    [
        "R2C1",
        "R2C2",
        "R2C3",
        "R2C4",
        "R2C5",
        "R2C6",
        "R2C7",
        "R2C8",
        "R2C9",
        "R2C10",
    ],
    [
        "R3C1",
        "R3C2",
        "R3C3",
        "R3C4",
        "R3C5",
        "R3C6",
        "R3C7",
        "R3C8",
        "R3C9",
        "R3C10",
    ],
    [
        "R4C1",
        "R4C2",
        "R4C3",
        "R4C4",
        "R4C5",
        "R4C6",
        "R4C7",
        "R4C8",
        "R4C9",
        "R4C10",
    ],
    [
        "R5C1",
        "R5C2",
        "R5C3",
        "R5C4",
        "R5C5",
        "R5C6",
        "R5C7",
        "R5C8",
        "R5C9",
        "R5C10",
    ],
];

export const sampleRadialChartData: {
    name: string;
    uv: number;
    pv: number;
    fill: string;
}[] = [
    { name: "18-24", uv: 31.47, pv: 2400, fill: "#8884d8" },
    { name: "25-29", uv: 26.69, pv: 4567, fill: "#83a6ed" },
    { name: "30-34", uv: -15.69, pv: 1398, fill: "#8dd1e1" },
    { name: "35-39", uv: 8.22, pv: 9800, fill: "#82ca9d" },
    { name: "40-49", uv: -8.63, pv: 3908, fill: "#a4de6c" },
    { name: "50+", uv: -2.63, pv: 4800, fill: "#d0ed57" },
    { name: "unknown", uv: 6.67, pv: 4800, fill: "#ffc658" },
];

export const sampleChartData: {
    name: string;
    uv: number;
    pv: number;
    amt: number;
}[] = [
    { name: "Page A", uv: 4000, pv: 2400, amt: 2400 },
    { name: "Page B", uv: 3000, pv: 1398, amt: 2210 },
    { name: "Page C", uv: 2000, pv: 9800, amt: 2290 },
    { name: "Page D", uv: 2780, pv: 3908, amt: 2000 },
    { name: "Page E", uv: 1890, pv: 4800, amt: 2181 },
    { name: "Page F", uv: 2390, pv: 3800, amt: 2500 },
    { name: "Page G", uv: 3490, pv: 4300, amt: 2100 },
];

export const samplePieChartData: {
    name: string;
    value: number;
}[] = [
    { name: "Group A", value: 400 },
    { name: "Group B", value: 300 },
    { name: "Group C", value: 300 },
    { name: "Group D", value: 200 },
    { name: "Group E", value: 278 },
];

export const sampleRadarChartData: {
    subject: string;
    A: number;
    B: number;
    C: number;
    fullMark: number;
}[] = [
    { subject: "Math", A: 120, B: 110, C: 100, fullMark: 150 },
    { subject: "Chinese", A: 98, B: 130, C: 90, fullMark: 150 },
    { subject: "English", A: 86, B: 130, C: 89, fullMark: 150 },
    { subject: "Geography", A: 99, B: 100, C: 90, fullMark: 150 },
    { subject: "Physics", A: 85, B: 90, C: 92, fullMark: 150 },
    { subject: "History", A: 65, B: 85, C: 10, fullMark: 150 },
];

export const sampleDashboardDefaultLayout: DefaultWidgetPosition[] = [];
//   { widgetId: "table-1", row: 0, column: 0, level: 0, width: 12 },
//   { widgetId: "gauge-1", row: 0, column: 1, level: 0, width: 12 },
//   { widgetId: "radial-multi", row: 1, column: 0, level: 0, width: 12 },
//   { widgetId: "radial-single", row: 1, column: 1, level: 0, width: 12 },
//   { widgetId: "area-1", row: 2, column: 0, level: 0, width: 12 },
//   { widgetId: "bar-1", row: 2, column: 1, level: 0, width: 12 },
//   { widgetId: "line-1", row: 3, column: 0, level: 0, width: 12 },
//   { widgetId: "composed-1", row: 3, column: 1, level: 0, width: 12 },
//   { widgetId: "pie-1", row: 4, column: 0, level: 0, width: 12 },
//   { widgetId: "radar-1", row: 4, column: 1, level: 0, width: 12 },
// ];

export const sampleSeriesLabelMap = {
    uv: "Unique Visitors",
    pv: "Page Views",
    amt: "Revenue (€)",
} as const;

export const samplePieLabelMap = {
    "Group A": "Direct Visits",
    "Group B": "Referrals",
    "Group C": "Social Media",
    "Group D": "Campaigns",
    "Group E": "Partners",
} as const;

export const sampleRadarLabelMap = {
    A: "Kroos",
    B: "Reus",
    C: "Ronaldo",
} as const;

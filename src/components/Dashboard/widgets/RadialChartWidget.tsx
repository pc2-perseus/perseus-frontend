import * as React from "react";
import { Box } from "@mui/material";
import {
    ResponsiveContainer,
    RadialBarChart,
    RadialBar,
    PolarAngleAxis,
    Legend,
    Tooltip,
} from "recharts";

export type RadialDatum = { label?: string; value: number; fill?: string };

export type RadialChartWidgetProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;

    // number | our simple shape | Recharts-like objects
    data: number | RadialDatum[] | Array<Record<string, any>>;
    dataKey?: string; // auto: "value" or "uv"
    nameKey?: string; // default "name" (falls back to "label")

    // visuals
    max?: number; // if data is number and max not provided, defaults to 100
    startAngle?: number; // default -110
    endAngle?: number; // default 110
    innerRadius?: number | string; // default "40%"
    outerRadius?: number | string; // default "100%"
    barSize?: number; // default 20
    roundedCaps?: boolean; // default true
    showLegend?: boolean; // default false
    showTooltip?: boolean; // default true
    showLabels?: boolean; // default false

    // colors
    respectItemFill?: boolean; // default true
    color?: string; // fallback color
    showValueBelow?: boolean; // default: true when `data` is a number
    valueFormatter?: (value: number, max?: number) => React.ReactNode; // optional
};

const RadialChartWidget: React.FC<RadialChartWidgetProps> & {
    __asDashboardWidget?: (p: RadialChartWidgetProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        component: React.ReactNode;
    };
} = () => null;

RadialChartWidget.__asDashboardWidget = (props) => {
    const {
        data,
        dataKey,
        nameKey = "name",
        max: maxProp,
        startAngle = -110,
        endAngle = 110,
        innerRadius = "40%",
        outerRadius = "100%",
        barSize = 20,
        roundedCaps = true,
        showLegend = false,
        showTooltip = true,
        showLabels = false,
        respectItemFill = true,
        color,
        showValueBelow,
        valueFormatter,
    } = props;

    const colorForValue = (v: number): string => {
        if (color) return color;
        if (v < 60) return "green";
        if (v < 70) return "lightgreen";
        if (v < 85) return "orange";
        return "red";
    };

    const isSingleNumber = typeof data === "number";
    const effectiveShowTooltip = showTooltip && !isSingleNumber;
    let effectiveDataKey = dataKey;
    let chartData: Array<Record<string, any>> = [];
    let max = maxProp;

    if (typeof data === "number") {
        // Default to gauge semantics
        max = typeof max === "number" ? max : 100;
        effectiveDataKey = effectiveDataKey ?? "value";
        const v = Math.max(0, Math.min(max, data));
        chartData = [
            {
                [effectiveDataKey]: v,
                [nameKey]: props.name ?? "Value",
                fill: colorForValue(v),
            },
        ];
    } else if (Array.isArray(data) && data.length > 0) {
        const first = data[0] as Record<string, any>;
        if (!effectiveDataKey) {
            if ("value" in first) effectiveDataKey = "value";
            else if ("uv" in first) effectiveDataKey = "uv";
            else effectiveDataKey = "value";
        }

        const looksLikeOurShape = "value" in first || "label" in first;
        if (looksLikeOurShape) {
            chartData = (data as RadialDatum[]).map((d, i) => {
                const v = typeof d.value === "number" ? d.value : 0;
                return {
                    [effectiveDataKey!]: v,
                    [nameKey]: d.label ?? `Item ${i + 1}`,
                    fill: respectItemFill && d.fill ? d.fill : colorForValue(v),
                };
            });
        } else {
            chartData = (data as Array<Record<string, any>>).map((d) => {
                const v =
                    typeof d[effectiveDataKey!] === "number"
                        ? d[effectiveDataKey!]
                        : 0;
                return {
                    ...d,
                    fill: respectItemFill && d.fill ? d.fill : colorForValue(v),
                };
            });
        }
    } else {
        effectiveDataKey = effectiveDataKey ?? "value";
        chartData = [];
    }

    let displayValue: React.ReactNode = null;

    if (isSingleNumber) {
        const v = chartData[0]?.[effectiveDataKey!] as number | undefined;
        const maxNum = typeof max === "number" ? max : undefined;

        const defaultText =
            typeof v === "number"
                ? typeof maxNum === "number"
                    ? `${v} / ${maxNum}`
                    : `${v}`
                : null;

        displayValue =
            typeof v === "number"
                ? valueFormatter
                    ? valueFormatter(v, maxNum)
                    : defaultText
                : null;
    }

    // Robust domain (never collapse)
    const numericValues = chartData
        .map((d) => d[effectiveDataKey!])
        .filter((v) => typeof v === "number") as number[];

    const hasNegative = numericValues.some((v) => v < 0);
    const maxVal = numericValues.length ? Math.max(...numericValues) : 0;
    const minVal = numericValues.length ? Math.min(...numericValues) : 0;

    const domain: [number, number] = (() => {
        if (typeof max === "number") {
            const min = hasNegative ? Math.min(0, minVal) : 0;
            return [min, max];
        }
        // auto: widen if collapsed
        const min = hasNegative ? minVal : 0;
        const upper = Math.max(maxVal, min + 1); // ensure range >= 1
        return [min, upper];
    })();

    const component = (
        <Box>
            <Box sx={{ width: "100%", height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                        data={chartData}
                        startAngle={startAngle}
                        endAngle={endAngle}
                        innerRadius={innerRadius}
                        outerRadius={outerRadius}
                    >
                        <PolarAngleAxis
                            type="number"
                            domain={domain}
                            tick={false}
                        />
                        <RadialBar
                            dataKey={effectiveDataKey!}
                            background={{ fill: "#eeeeeed2" }}
                            cornerRadius={roundedCaps ? barSize / 10 : 0}
                            label={
                                showLabels
                                    ? { position: "insideStart", fill: "#666" }
                                    : false
                            }
                        />
                        {showLegend && (
                            <Legend
                                iconSize={15}
                                layout="vertical"
                                verticalAlign="middle"
                                align="right"
                                height={200}
                                width={120}
                            />
                        )}
                        {effectiveShowTooltip && <Tooltip />}
                        {isSingleNumber && (showValueBelow ?? true) && (
                            <text
                                x="50%"
                                y="50%"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                style={{
                                    fontSize: "1.1rem",
                                    fontWeight: 400,
                                    fill: "#dbd8d8ff",
                                }}
                            >
                                {displayValue}
                            </text>
                        )}
                    </RadialBarChart>
                </ResponsiveContainer>
            </Box>
            <Box
                sx={{
                    mt: 0.5,
                    textAlign: "center",
                    color: "text.secondary",
                    typography: "caption",
                    fontSize: "0.95rem",
                }}
            >
                {props.name}
            </Box>
        </Box>
    );

    return {
        id: props.id,
        name: props.name,
        description: props.description,
        category: props.category ?? "General",
        component,
    };
};

export default RadialChartWidget;

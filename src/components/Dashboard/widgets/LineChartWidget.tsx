import * as React from "react";
import { Box } from "@mui/material";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";
import LegendPills from "../components/LegendPills";

export type LineChartWidgetProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;

    data: Array<number | Record<string, any>>;
    xKey?: string;
    yKeys?: string[]; // optional; auto-inferred if omitted

    height?: number; // default 260
    smooth?: boolean; // default true (monotone)
    showDots?: boolean; // default false
    showGrid?: boolean; // default true
    showLegend?: boolean; // default true (interactive)
    showTooltip?: boolean; // default true

    colors?: string[]; // palette

    seriesLabelMap?: Record<string, string>;
    xTickFormatter?: (x: any, index: number) => string;
    yTickFormatter?: (y: number, index: number) => string;
    valueFormatter?: (value: number, key: string) => string | number;
};

const DEFAULT_LINE_COLORS = [
    "#1976d2",
    "#9c27b0",
    "#2e7d32",
    "#ed6c02",
    "#d32f2f",
    "#0288d1",
];

// ---------- Helpers ----------
function inferXKey(obj: Record<string, any>): string {
    const cands = ["name", "x", "label", "time", "date", "t"];
    for (const c of cands) if (c in obj) return c;
    for (const k of Object.keys(obj)) if (typeof obj[k] !== "number") return k;
    return "x";
}

function inferYKeys(objs: Record<string, any>[], xKey: string): string[] {
    if (objs.length === 0) return ["value"];
    const s = new Set<string>();
    for (const o of objs) {
        for (const [k, v] of Object.entries(o)) {
            if (k === xKey) continue;
            if (typeof v === "number" && Number.isFinite(v)) s.add(k);
        }
    }
    return s.size ? Array.from(s) : ["value"];
}

function normalizeData(
    data: Array<number | Record<string, any>>,
    xKeyProp?: string
): { rows: Record<string, any>[]; xKey: string } {
    if (!Array.isArray(data) || data.length === 0) {
        return { rows: [], xKey: xKeyProp ?? "x" };
    }
    if (typeof data[0] === "number") {
        const rows = (data as number[]).map((v, i) => ({ idx: i, value: v }));
        return { rows, xKey: xKeyProp ?? "idx" };
    }
    const objs = data as Record<string, any>[];
    const xKey = xKeyProp ?? inferXKey(objs[0]);
    const rows = objs.map((o, i) =>
        o[xKey] !== undefined ? o : { [xKey]: i, ...o }
    );
    return { rows, xKey };
}

function makeLineId(widgetId: string, key: string) {
    return `line_${widgetId.replace(/\W/g, "_")}__${key.replace(/\W/g, "_")}`;
}

// ---------- Inner component ----------
const LineChartInner: React.FC<LineChartWidgetProps> = (props) => {
    const {
        data,
        xKey: xKeyProp,
        yKeys: yKeysProp,
        id,
        name,

        height = 260,
        smooth = true,
        showDots = false,
        showGrid = true,
        showLegend = true,
        showTooltip = true,

        colors = DEFAULT_LINE_COLORS,

        xTickFormatter,
        yTickFormatter,
        valueFormatter,
    } = props;

    const { rows, xKey } = React.useMemo(
        () => normalizeData(data, xKeyProp),
        [data, xKeyProp]
    );

    // infer yKeys if omitted
    const yKeys = React.useMemo(() => {
        if (yKeysProp?.length) return yKeysProp;
        return inferYKeys(rows, xKey);
    }, [rows, xKey, yKeysProp]);

    const series = React.useMemo(
        () =>
            yKeys.map((k, i) => ({
                key: k,
                color: colors[i % colors.length],
                id: makeLineId(id, k),
            })),
        [yKeys, colors, id]
    );

    // toggle state: all ON by default
    const [activeKeys, setActiveKeys] = React.useState<Set<string>>(
        () => new Set(yKeys)
    );

    // keep toggles in sync with dynamic yKeys
    React.useEffect(() => {
        setActiveKeys((prev) => {
            const next = new Set<string>();
            for (const k of yKeys) next.add(prev.has(k) ? k : k);
            return next;
        });
    }, [yKeys]);

    const toggleKey = (k: string) =>
        setActiveKeys((prev) => {
            const next = new Set(prev);
            if (next.has(k)) next.delete(k);
            else next.add(k);
            return next;
        });

    // legend items to enforce color/order even if payload is empty initially
    const legendItems = React.useMemo(
        () =>
            series.map((s) => ({
                value: s.key,
                label: props.seriesLabelMap?.[s.key] ?? s.key,
                color: s.color,
                type: "line" as const,
            })),
        [series, props.seriesLabelMap]
    );

    // plug LegendPills into Legend `content`
    const renderLegend = (legendProps: any) => {
        type RP = {
            value: string;
            color?: string;
            type?: "line" | "square" | "circle";
        } & Record<string, any>;
        const enriched = (legendProps.payload as RP[] | undefined)?.map(
            (it) => ({
                value: String(it.value), // raw key for toggling
                label:
                    props.seriesLabelMap?.[String(it.value)] ??
                    String(it.value),
                color: it.color,
                type: (it.type as any) ?? "line",
            })
        );

        return (
            <LegendPills
                payload={enriched}
                fallback={legendItems}
                activeKeys={activeKeys}
                onToggle={toggleKey}
            />
        );
    };

    return (
        <Box>
            <Box sx={{ width: "100%", height }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={rows}>
                        {showGrid && <CartesianGrid strokeDasharray="3 3" />}
                        <XAxis
                            dataKey={xKey}
                            tickFormatter={xTickFormatter}
                            tickMargin={8}
                            axisLine={false}
                        />
                        <YAxis
                            tickFormatter={yTickFormatter}
                            width={40}
                            axisLine={false}
                            tickLine={false}
                        />
                        {showTooltip && (
                            <Tooltip
                                formatter={(value: any, key: any) => {
                                    const num =
                                        typeof value === "number"
                                            ? value
                                            : Number(value);
                                    const display =
                                        props.seriesLabelMap?.[String(key)] ??
                                        String(key);
                                    const out = valueFormatter
                                        ? valueFormatter(num, display)
                                        : num;
                                    return [out, display];
                                }}
                            />
                        )}
                        {showLegend && (
                            <Legend
                                verticalAlign="bottom"
                                align="center"
                                wrapperStyle={{ paddingTop: 8 }}
                                content={renderLegend}
                            />
                        )}
                        {series.map(({ key, color }) => (
                            <Line
                                key={key}
                                dataKey={key}
                                type={smooth ? "monotone" : "linear"}
                                stroke={color}
                                dot={showDots}
                                strokeWidth={2}
                                activeDot={{ r: 4 }}
                                hide={!activeKeys.has(key)}
                            />
                        ))}
                    </LineChart>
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
                {name}
            </Box>
        </Box>
    );
};

// ---------- Adapter shell ----------
const LineChartWidget: React.FC<LineChartWidgetProps> & {
    __asDashboardWidget?: (p: LineChartWidgetProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        component: React.ReactNode;
    };
} = () => null;

LineChartWidget.__asDashboardWidget = (p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category ?? "General",
    component: <LineChartInner {...p} />,
});

export default LineChartWidget;

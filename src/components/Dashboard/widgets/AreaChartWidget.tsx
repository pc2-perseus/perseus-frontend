import * as React from "react";
import { Box } from "@mui/material";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";
import LegendPills from "../components/LegendPills";

export type AreaChartWidgetProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;

    data: Array<number | Record<string, any>>;
    xKey?: string;
    yKeys?: string[]; // optional; auto-inferred if omitted

    height?: number; // default 260
    stacked?: boolean; // default false
    smooth?: boolean; // default true
    showDots?: boolean; // default false
    showGrid?: boolean; // default true
    showLegend?: boolean; // default true (interactive)
    showTooltip?: boolean; // default true
    areaOpacity?: number; // default 0.35

    colors?: string[]; // default palette
    respectItemColors?: boolean; // reserved
    seriesLabelMap?: Record<string, string>;
    xTickFormatter?: (x: any, index: number) => string;
    yTickFormatter?: (y: number, index: number) => string;
    valueFormatter?: (value: number, key: string) => string | number;
};

const DEFAULT_PALETTE = [
    "#1976d2",
    "#9c27b0",
    "#2e7d32",
    "#ed6c02",
    "#d81b60",
    "#00897b",
    "#5d4037",
];

// ---------- Helpers ----------
function inferXKey(objSample: Record<string, any>): string {
    const candidates = ["name", "x", "label", "time", "date", "t"];
    for (const c of candidates) if (c in objSample) return c;
    for (const k of Object.keys(objSample)) {
        if (typeof objSample[k] !== "number") return k;
    }
    return "x";
}

function inferYKeys(objs: Record<string, any>[], xKey: string): string[] {
    if (objs.length === 0) return ["value"];
    const out: string[] = [];
    for (const o of objs) {
        for (const [k, v] of Object.entries(o)) {
            if (k === xKey) continue;
            if (typeof v === "number" && Number.isFinite(v)) out.push(k);
        }
    }
    return out.length ? Array.from(new Set(out)) : ["value"];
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

function makeGradientId(widgetId: string, seriesKey: string) {
    return `areaGrad_${widgetId.replace(/\W/g, "_")}__${seriesKey.replace(/\W/g, "_")}`;
}

// ---------- Inner component ----------
const AreaChartInner: React.FC<AreaChartWidgetProps> = (props) => {
    const {
        data,
        xKey: xKeyProp,
        yKeys: yKeysProp,
        id,
        name,

        height = 260,
        stacked = false,
        smooth = true,
        showDots = false,
        showGrid = true,
        showLegend = true, // interactive legend ON by default
        showTooltip = true,
        areaOpacity = 0.35,

        colors = DEFAULT_PALETTE,

        xTickFormatter,
        yTickFormatter,
        valueFormatter,
    } = props;

    const { rows, xKey } = React.useMemo(
        () => normalizeData(data, xKeyProp),
        [data, xKeyProp]
    );

    // Auto-infer yKeys if not provided
    const yKeys = React.useMemo(() => {
        if (yKeysProp?.length) return yKeysProp;
        const objRows =
            typeof rows[0]?.[xKey] !== "undefined"
                ? rows
                : ([] as Record<string, any>[]);
        return inferYKeys(objRows, xKey);
    }, [rows, xKey, yKeysProp]);

    const seriesStyles = React.useMemo(
        () =>
            yKeys.map((k, i) => ({
                key: k,
                color: colors[i % colors.length],
                gradientId: makeGradientId(id, k),
            })),
        [yKeys, colors, id]
    );

    // Toggle state (all ON by default)
    const [activeKeys, setActiveKeys] = React.useState<Set<string>>(
        () => new Set(yKeys)
    );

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

    // Fixed legend items for color/order control
    const legendItems = React.useMemo(
        () =>
            seriesStyles.map((s) => ({
                value: s.key,
                label: props.seriesLabelMap?.[s.key] ?? s.key,
                color: s.color,
                type: "circle" as const,
            })),
        [seriesStyles, props.seriesLabelMap]
    );

    // Adapter to use LegendPills with Recharts Legend `content`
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
                    <AreaChart data={rows}>
                        <defs>
                            {seriesStyles.map(({ gradientId, color }) => (
                                <linearGradient
                                    key={gradientId}
                                    id={gradientId}
                                    x1="0"
                                    x2="0"
                                    y1="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor={color}
                                        stopOpacity={areaOpacity}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor={color}
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            ))}
                        </defs>

                        {showGrid && (
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />
                        )}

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

                        {seriesStyles.map(({ key, color, gradientId }) => (
                            <Area
                                key={key}
                                type={smooth ? "monotone" : "linear"}
                                dataKey={key}
                                stroke={color}
                                fill={`url(#${gradientId})`}
                                fillOpacity={1}
                                dot={showDots}
                                strokeWidth={2}
                                activeDot={{ r: 4 }}
                                stackId={stacked ? "stack" : undefined}
                                hide={!activeKeys.has(key)}
                            />
                        ))}
                    </AreaChart>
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
const AreaChartWidget: React.FC<AreaChartWidgetProps> & {
    __asDashboardWidget?: (p: AreaChartWidgetProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        component: React.ReactNode;
    };
} = () => null;

AreaChartWidget.__asDashboardWidget = (p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category ?? "General",
    component: <AreaChartInner {...p} />,
});

export default AreaChartWidget;

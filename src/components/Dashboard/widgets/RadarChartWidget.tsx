import * as React from "react";
import { Box } from "@mui/material";
import {
    ResponsiveContainer,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    Legend,
    Tooltip,
} from "recharts";
import LegendPills from "../components/LegendPills";

export type RadarDatum = Record<string, any>;

export type RadarChartWidgetProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;

    data: RadarDatum[];

    // Keys
    angleKey?: string; // axis labels (e.g., "subject"), default inferred
    seriesKeys?: string[]; // e.g., ["A", "B"]; inferred if omitted
    radiusMaxKey?: string; // optional key providing per-row max (e.g., "fullMark")

    // Visuals
    height?: number; // default 260
    showGrid?: boolean; // default true
    showLegend?: boolean; // default true
    showTooltip?: boolean; // default true
    gridType?: "polygon" | "circle"; // default "polygon"
    radiusTicks?: Array<number | string | { value: number | string }>; // optional explicit radius ticks

    // Styling
    colors?: string[]; // palette for series
    strokeOpacity?: number; // default 0.9
    fillOpacity?: number; // default 0.2

    // Formatters
    seriesLabelMap?: Record<string, string>; // optional label overrides for series keys
    valueFormatter?: (value: number, seriesKey: string) => string | number;
    angleTickFormatter?: (label: string, index: number) => string;
    radiusTickFormatter?: (value: number, index: number) => string;
};

const DEFAULT_COLORS = [
    "#1976d2",
    "#ed6c02",
    "#2e7d32",
    "#9c27b0",
    "#d32f2f",
    "#0288d1",
];

// --- Helpers ---
function inferAngleKey(row: RadarDatum): string {
    const candidates = ["subject", "name", "label", "metric", "category"];
    for (const c of candidates) if (c in row) return c;
    // fallback: first non-numeric field
    for (const k of Object.keys(row)) if (typeof row[k] !== "number") return k;
    return Object.keys(row)[0] ?? "subject";
}

function inferSeriesKeys(rows: RadarDatum[], angleKey: string): string[] {
    if (!rows.length) return [];
    const set = new Set<string>();
    for (const r of rows) {
        for (const [k, v] of Object.entries(r)) {
            if (k === angleKey) continue;
            if (typeof v === "number" && Number.isFinite(v)) set.add(k);
        }
    }
    return Array.from(set);
}

// --- Inner component ---
const RadarChartInner: React.FC<RadarChartWidgetProps> = (props) => {
    const {
        data,
        name,

        angleKey: angleKeyProp,
        seriesKeys: seriesKeysProp,
        radiusMaxKey,

        height = 260,
        showGrid = true,
        showLegend = true,
        showTooltip = true,
        gridType = "polygon",
        radiusTicks,

        colors = DEFAULT_COLORS,
        strokeOpacity = 0.9,
        fillOpacity = 0.2,

        valueFormatter,
        angleTickFormatter,
        radiusTickFormatter,
    } = props;

    const angleKey = React.useMemo(() => {
        if (angleKeyProp) return angleKeyProp;
        if (data.length > 0) return inferAngleKey(data[0]);
        return "subject";
    }, [angleKeyProp, data]);

    // infer series (exclude angleKey and common “fullMark” fields)
    const seriesKeys = React.useMemo(() => {
        const inferred = seriesKeysProp?.length
            ? seriesKeysProp
            : inferSeriesKeys(data, angleKey);
        // drop radiusMaxKey if it overlaps
        return inferred.filter((k) => k !== radiusMaxKey && k !== "fullMark");
    }, [seriesKeysProp, data, angleKey, radiusMaxKey]);

    // palette mapping
    const seriesStyles = React.useMemo(
        () =>
            seriesKeys.map((k, i) => ({
                key: k,
                color: colors[i % colors.length],
            })),
        [seriesKeys, colors]
    );

    // legend toggling
    const [activeKeys, setActiveKeys] = React.useState<Set<string>>(
        () => new Set(seriesKeys)
    );

    React.useEffect(() => {
        setActiveKeys((prev) => {
            const next = new Set<string>();
            for (const k of seriesKeys) next.add(prev.has(k) ? k : k);
            return next;
        });
    }, [seriesKeys]);

    const toggleKey = (k: string) =>
        setActiveKeys((prev) => {
            const next = new Set(prev);
            if (next.has(k)) next.delete(k);
            else next.add(k);
            return next;
        });

    const legendItems = React.useMemo(
        () =>
            seriesStyles.map((s) => ({
                value: s.key,
                label: props.seriesLabelMap?.[s.key] ?? s.key,
                color: s.color,
                type: "square" as const,
            })),
        [seriesStyles, props.seriesLabelMap]
    );

    const renderLegend = (legendProps: any) => {
        const payloadWithLabels =
            (legendProps.payload as any[])?.map((it) => ({
                ...it,
                label:
                    props.seriesLabelMap?.[String(it.value)] ??
                    String(it.value),
            })) ?? undefined;
        return (
            <LegendPills
                payload={payloadWithLabels}
                fallback={legendItems}
                activeKeys={activeKeys}
                onToggle={toggleKey}
            />
        );
    };

    const radiusMax = React.useMemo(() => {
        if (!data.length) return 0;
        if (radiusMaxKey && data[0][radiusMaxKey] != null) {
            // use max over that column
            return Math.max(...data.map((d) => Number(d[radiusMaxKey!] ?? 0)));
        }
        if ("fullMark" in (data[0] ?? {})) {
            return Math.max(...data.map((d) => Number(d["fullMark"] ?? 0)));
        }
        // compute across active series
        let m = 0;
        for (const row of data) {
            for (const k of seriesKeys) {
                if (!activeKeys.has(k)) continue;
                const v = Number(row[k]);
                if (Number.isFinite(v)) m = Math.max(m, v);
            }
        }
        return m || 0;
    }, [data, seriesKeys, activeKeys, radiusMaxKey]);

    return (
        <Box>
            <Box sx={{ width: "100%", height }}>
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={data}>
                        {showGrid && <PolarGrid gridType={gridType} />}
                        <PolarAngleAxis
                            dataKey={angleKey}
                            tickFormatter={angleTickFormatter}
                        />
                        <PolarRadiusAxis
                            domain={[0, radiusMax || "auto"]}
                            tickFormatter={radiusTickFormatter}
                            tickCount={radiusTicks ? undefined : 5}
                            axisLine={false}
                        />

                        {showTooltip && (
                            <Tooltip
                                formatter={(value: any, key: any) => {
                                    const num =
                                        typeof value === "number"
                                            ? value
                                            : Number(value);
                                    const label =
                                        props.seriesLabelMap?.[String(key)] ??
                                        String(key); // <-- use mapping
                                    const out = valueFormatter
                                        ? valueFormatter(num, label)
                                        : num;
                                    return [out, label];
                                }}
                            />
                        )}

                        {showLegend && (
                            <Legend
                                verticalAlign="bottom"
                                align="center"
                                wrapperStyle={{ bottom: -5 }}
                                content={renderLegend}
                            />
                        )}

                        {seriesStyles.map(({ key, color }) => (
                            <Radar
                                key={key}
                                name={key}
                                dataKey={key}
                                stroke={color}
                                fill={color}
                                fillOpacity={fillOpacity}
                                strokeOpacity={strokeOpacity}
                                isAnimationActive
                                hide={!activeKeys.has(key)}
                            />
                        ))}
                    </RadarChart>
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

// --- Adapter shell for the Dashboard ---
const RadarChartWidget: React.FC<RadarChartWidgetProps> & {
    __asDashboardWidget?: (p: RadarChartWidgetProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        component: React.ReactNode;
    };
} = () => null;

RadarChartWidget.__asDashboardWidget = (p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category ?? "General",
    component: <RadarChartInner {...p} />,
});

export default RadarChartWidget;

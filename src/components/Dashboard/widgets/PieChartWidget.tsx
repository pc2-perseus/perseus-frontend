import * as React from "react";
import { Box } from "@mui/material";
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
} from "recharts";
import LegendPills from "../components/LegendPills";

export type PieDatum = { name: string; value: number };

export type PieChartWidgetProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;

    // Data
    data: PieDatum[];
    nameKey?: keyof PieDatum; // default: "name"
    valueKey?: keyof PieDatum; // default: "value"

    // Visuals
    height?: number; // default 260
    innerRadius?: number | string; // default "55%"
    outerRadius?: number | string; // default "80%"
    startAngle?: number; // default 90
    endAngle?: number; // default -270 (clockwise donut)
    showLegend?: boolean; // default true (interactive)
    showTooltip?: boolean; // default true
    showLabels?: boolean; // default false

    // Styling
    colors?: string[]; // palette

    // Formatters
    valueFormatter?: (
        value: number,
        name: string,
        percent: number
    ) => string | number;
    labelFormatter?: (name: string, value: number, percent: number) => string;

    // NEW: custom display labels for slices (by raw name)
    seriesLabelMap?: Record<string, string>;
};

const DEFAULT_COLORS = [
    "#1976d2",
    "#ed6c02",
    "#2e7d32",
    "#9c27b0",
    "#d32f2f",
    "#0288d1",
];

// ---------- Inner component ----------
const PieChartInner: React.FC<PieChartWidgetProps> = (props) => {
    const {
        data,
        name,

        nameKey = "name",
        valueKey = "value",

        height = 260,
        innerRadius = "55%",
        outerRadius = "80%",
        startAngle = 90,
        endAngle = -270,

        showLegend = true,
        showTooltip = true,
        showLabels = false,

        colors = DEFAULT_COLORS,
        valueFormatter,
        labelFormatter,
        seriesLabelMap,
    } = props;

    const getRawName = (d: any) => String(d?.[nameKey]);
    const displayOf = (raw: string) => seriesLabelMap?.[raw] ?? raw;

    // Stable color map by raw slice name
    const colorByName = React.useMemo(() => {
        const map = new Map<string, string>();
        data.forEach((d, i) =>
            map.set(getRawName(d), colors[i % colors.length])
        );
        return map;
    }, [data, nameKey, colors]);

    // Interactive legend: toggling slices ON/OFF by raw name
    const [activeKeys, setActiveKeys] = React.useState<Set<string>>(
        () => new Set(data.map(getRawName))
    );

    // Sync actives if data changes
    React.useEffect(() => {
        const names = new Set(data.map(getRawName));
        setActiveKeys((prev) => {
            const next = new Set<string>();
            for (const n of names) next.add(prev.has(n) ? n : n);
            return next;
        });
    }, [data, nameKey]);

    const toggleKey = (k: string) =>
        setActiveKeys((prev) => {
            const next = new Set(prev);
            if (next.has(k)) next.delete(k);
            else next.add(k);
            return next;
        });

    // Only render active slices; keep color mapping stable
    const filtered = React.useMemo(
        () => data.filter((d) => activeKeys.has(getRawName(d))),
        [data, activeKeys]
    );

    // Legend items with custom labels but raw toggle keys
    const legendItems = React.useMemo(
        () =>
            data.map((d) => {
                const raw = getRawName(d);
                return {
                    value: raw, // raw key (toggle id)
                    label: displayOf(raw), // display label
                    color: colorByName.get(raw)!,
                    type: "square" as const,
                };
            }),
        [data, colorByName, seriesLabelMap]
    );

    const renderLegend = () => (
        <LegendPills
            // We pass our enriched items so labels are correct & stable
            payload={legendItems as any[]}
            fallback={legendItems}
            activeKeys={activeKeys}
            onToggle={toggleKey}
        />
    );

    // Tooltip formatter — look up the hovered slice from the item's payload,
    // then compute percent over ACTIVE total and apply custom label mapping.
    const tooltipFormatter = (v: any, _n: any, item: any) => {
        const raw = String(item?.payload?.[nameKey] ?? "");
        const val = typeof v === "number" ? v : Number(v);
        const total =
            filtered.reduce(
                (s, d) => s + Number((d as any)[valueKey] as number),
                0
            ) || 1;
        const pct = val / total;
        const label = displayOf(raw);
        const out = valueFormatter ? valueFormatter(val, label, pct) : val;
        return [out, label];
    };

    // On-slice label (if enabled) with custom label mapping
    const labelFn = (p: any) => {
        const val = Number(p.value);
        const raw = String(p.name);
        const pct = p.percent ?? 0;
        const label = displayOf(raw);
        if (labelFormatter) return labelFormatter(label, val, pct);
        return `${label} (${Math.round(pct * 100)}%)`;
    };

    return (
        <Box>
            <Box sx={{ width: "100%", height }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={filtered}
                            dataKey={String(valueKey)}
                            nameKey={String(nameKey)}
                            innerRadius={innerRadius}
                            outerRadius={outerRadius}
                            startAngle={startAngle}
                            endAngle={endAngle}
                            isAnimationActive
                            label={showLabels ? labelFn : undefined}
                            paddingAngle={1}
                        >
                            {filtered.map((entry) => {
                                const raw = getRawName(entry);
                                const c =
                                    colorByName.get(raw) ?? DEFAULT_COLORS[0];
                                return <Cell key={`cell-${raw}`} fill={c} />;
                            })}
                        </Pie>

                        {showTooltip && (
                            <Tooltip formatter={tooltipFormatter} />
                        )}

                        {showLegend && (
                            <Legend
                                verticalAlign="bottom"
                                align="center"
                                wrapperStyle={{ paddingTop: 8 }}
                                content={renderLegend}
                            />
                        )}
                    </PieChart>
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
const PieChartWidget: React.FC<PieChartWidgetProps> & {
    __asDashboardWidget?: (p: PieChartWidgetProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        component: React.ReactNode;
    };
} = () => null;

PieChartWidget.__asDashboardWidget = (p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    category: p.category ?? "General",
    component: <PieChartInner {...p} />,
});

export default PieChartWidget;

import * as React from "react";
import { Box } from "@mui/material";

/**
 * Reusable clickable legend “pills”.
 * - Works with Recharts Legend `content` callback.
 * - You can pass `payload` from Recharts and a `fallback` (your own items)
 *   to control color/order when Recharts payload is empty.
 */
export type LegendItem = {
    value: string; // series key / label
    label?: string;
    color?: string; // swatch color
    type?: "circle" | "square" | "line";
};

export type LegendPillsProps = {
    payload?: any[]; // from Recharts LegendProps.payload
    fallback?: LegendItem[]; // your own items to enforce color/order
    activeKeys: Set<string>; // ON/OFF state per key
    onToggle: (key: string) => void;
    swatchSize?: number; // default 12
    fontSize?: number; // default 12
    sx?: any; // optional MUI sx to style the container
};

const LegendPills: React.FC<LegendPillsProps> = ({
    payload,
    fallback,
    activeKeys,
    onToggle,
    swatchSize = 12,
    fontSize = 12,
    sx,
}) => {
    const items: LegendItem[] = (payload as LegendItem[])?.length
        ? (payload as LegendItem[])
        : (fallback ?? []);

    return (
        <Box
            sx={{
                mt: 1,
                px: 1,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 1.25,
                ...sx,
            }}
        >
            {items.map((item) => {
                const k = String(item.value);
                const text = item.label ?? k;
                const on = activeKeys.has(k);
                return (
                    <Box
                        key={k}
                        onClick={() => onToggle(k)}
                        sx={{
                            userSelect: "none",
                            cursor: "pointer",
                            opacity: on ? 1 : 0.45,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.75,
                            borderRadius: 1,
                            px: 1,
                            py: 0.5,
                            "&:hover": { opacity: 0.85 },
                        }}
                        title={on ? `Hide ${k}` : `Show ${k}`}
                    >
                        <span
                            style={{
                                width: swatchSize,
                                height: swatchSize,
                                display: "inline-block",
                                background: item.color ?? "#999",
                                borderRadius:
                                    item.type === "circle" ? swatchSize / 2 : 2,
                            }}
                        />
                        <span style={{ fontSize }}>{text}</span>
                    </Box>
                );
            })}
        </Box>
    );
};

export default LegendPills;

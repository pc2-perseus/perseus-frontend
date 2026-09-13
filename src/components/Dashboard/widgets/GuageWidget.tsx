import * as React from "react";
import { Box } from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";

export type GaugeWidgetProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;

    // Gauge specifics
    data: number; // value to display
    color?: string; // optional arc color
};

/**
 * Headless adapter component: renders nothing by itself.
 * Dashboard detects `__asDashboardWidget` and uses the returned
 * `component` inside its own Widget chrome.
 */
const GaugeWidget: React.FC<GaugeWidgetProps> & {
    __asDashboardWidget?: (p: GaugeWidgetProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        component: React.ReactNode;
    };
} = () => null;

GaugeWidget.__asDashboardWidget = (props) => {
    const getColor = (value: number): string => {
        if (props.color) return props.color; // override if provided

        if (value < 60) return "green";
        if (value < 70) return "yellow";
        if (value < 85) return "orange";
        return "red";
    };
    const normalizedValue = Math.max(0, Math.min(100, props.data));
    const gaugeEl = (
        <Box>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    width: "100%",
                }}
            >
                <Box sx={{ position: "relative", display: "inline-flex" }}>
                    <CircularProgress
                        variant="determinate"
                        value={100}
                        size={160}
                        thickness={4}
                        sx={{
                            color: "#eeeeeed2",
                            position: "absolute",
                            inset: 0,
                        }}
                    />
                    <CircularProgress
                        variant="determinate"
                        value={normalizedValue}
                        size={160}
                        thickness={4}
                        sx={{
                            color: getColor(props.data),
                            "& .MuiCircularProgress-circle": {
                                strokeLinecap: "round",
                            },
                        }}
                    />
                    <Box
                        sx={{
                            inset: 0,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            position: "absolute",
                            color: "text.primary",
                            fontSize: "1.6rem",
                            fontWeight: 600,
                        }}
                    >
                        {normalizedValue}%
                    </Box>
                </Box>
            </Box>
            <Box
                sx={{
                    mt: 1.5,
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
        component: gaugeEl,
    };
};

export default GaugeWidget;

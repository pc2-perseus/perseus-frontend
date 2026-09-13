// React imports
import React, { type JSX } from "react";

// MUI imports
import Typography from "@mui/material/Typography";
import { Box } from "@mui/material";

// Package imports
import Clock from "react-clock";
import "react-clock/dist/Clock.css";

// Custom imports
import { periodicHook } from "./func/periodicHook";

export const AnalogClockID = "AnalogClock";

export const AnalogClockNAME = "Analog Clock";

export const AnalogClockDESCRIPTION = "Displays the current time";

/**
 * Renders an analog clock component.
 *
 * @returns {JSX.Element} The rendered analog clock component.
 */
export default function AnalogClock(): JSX.Element {
    const [time, updateTime] = React.useState<Date>(new Date());

    periodicHook(() => {
        updateTime(new Date());
    }, 1000);
    return (
        <>
            <Typography
                variant="h5"
                sx={{ mb: 3 }}
                className="data-snack-header"
            >
                Analog Clock
            </Typography>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
                <Clock value={time} renderNumbers={true} size={200} />
            </Box>
        </>
    );
}

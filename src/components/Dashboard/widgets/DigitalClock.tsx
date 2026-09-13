// React imports
import React, { type JSX } from "react";

// MUI imports
import Typography from "@mui/material/Typography";
import { Box } from "@mui/material";

// Custom imports
import { periodicHook } from "./func/periodicHook";
export const DigitalClockID = "DigitalClock";

export const DigitalClockNAME = "Digital Clock";

export const DigitalClockDESCRIPTION = "Displays the current time";

/**
 * Renders a digital clock displaying the current time.
 * @returns {JSX.Element} The JSX element representing the digital clock.
 */

export default function DigitalClock(): JSX.Element {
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
                Digital Clock
            </Typography>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
                <Typography variant="h1">
                    {time.toLocaleString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                    })}
                </Typography>
            </Box>
        </>
    );
}

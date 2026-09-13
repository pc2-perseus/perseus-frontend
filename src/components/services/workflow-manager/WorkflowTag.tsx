import React from "react";
import { Chip, Theme, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";

export default function WorkflowTag({
    tag,
}: {
    tag: string;
}): React.ReactElement {
    const theme: Theme = useTheme();

    const darkMode: boolean = theme.palette.mode === "dark";

    let hash: number = 2166136261;

    for (let i = 0; i < tag.length; i++) {
        hash ^= tag.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }

    hash >>>= 0;

    const color: string = `hsl(${hash % 360}, ${55 + ((hash >>> 8) % 25)}%, ${darkMode ? 45 + ((hash >>> 16) % 15) : 25 + ((hash >>> 16) % 15)}%)`;

    return (
        <Chip
            label={tag}
            color="primary"
            variant="outlined"
            size="small"
            sx={{
                color: darkMode ? "#fff" : "#fff",
                backgroundColor: alpha(color, darkMode ? 0.35 : 0.8),
                borderColor: color,
            }}
        />
    );
}

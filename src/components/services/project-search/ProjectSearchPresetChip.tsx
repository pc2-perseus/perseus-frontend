// React imports
import React from "react";

// MUI imports
import { Chip, Tooltip } from "@mui/material";

// Icon imports
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

// Custom imports
import ProjectSearchPreset from "../../../interfaces/ProjectSearchPreset.ts";

export default function ProjectSearchPresetChip({
    preset,
    onLoad,
    onDelete,
    active = false,
}: {
    preset: ProjectSearchPreset;
    onLoad?: (preset: ProjectSearchPreset) => void;
    onDelete?: (preset: ProjectSearchPreset) => void;
    active?: boolean;
}): React.ReactElement {
    const chip = (
        <Chip
            label={preset.name}
            color={active ? "primary" : "default"}
            variant={active ? "filled" : "outlined"}
            clickable={onLoad !== undefined}
            onClick={() => onLoad?.(preset)}
            deleteIcon={
                <Tooltip title={`Delete ${preset.name}`}>
                    <DeleteOutlineIcon aria-label={`Delete ${preset.name}`} />
                </Tooltip>
            }
            onDelete={() => onDelete?.(preset)}
        />
    );

    return active ? <Tooltip title="Active preset">{chip}</Tooltip> : chip;
}

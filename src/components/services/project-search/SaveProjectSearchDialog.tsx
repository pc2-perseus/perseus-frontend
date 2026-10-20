// React imports
import React from "react";

// MUI imports
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
} from "@mui/material";

// Custom imports
import ProjectSearchPreset from "../../../interfaces/ProjectSearchPreset.ts";
import { saveProjectSearchPreset } from "../../../utils/projectSearchPresets.ts";

export default function SaveProjectSearchDialog({
    open,
    hash,
    presets,
    onClose,
    onSaved,
}: {
    open: boolean;
    hash: string;
    presets: ProjectSearchPreset[];
    onClose: () => void;
    onSaved: (
        presets: ProjectSearchPreset[],
        preset: ProjectSearchPreset
    ) => void;
}): React.ReactElement {
    const [name, setName] = React.useState<string>("");
    const [error, setError] = React.useState<string>("");

    React.useEffect(() => {
        if (open) {
            setName("");
            setError("");
        }
    }, [open]);

    function save() {
        const trimmedName = name.trim();
        if (trimmedName.length === 0) {
            setError("Please enter a name for this search.");
            return;
        }

        if (
            presets.some(
                (preset: ProjectSearchPreset) =>
                    preset.name.toLocaleLowerCase() ===
                    trimmedName.toLocaleLowerCase()
            )
        ) {
            setError("A search preset with this name already exists.");
            return;
        }

        const savedPreset = { name: trimmedName, hash };
        onSaved(saveProjectSearchPreset(savedPreset), savedPreset);
        onClose();
    }

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Save this search</DialogTitle>
            <DialogContent>
                <TextField
                    autoFocus
                    fullWidth
                    label="Preset name"
                    value={name}
                    onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        setName(event.currentTarget.value);
                        setError("");
                    }}
                    error={error.length > 0}
                    helperText={error}
                    margin="dense"
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={save} variant="contained">
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}

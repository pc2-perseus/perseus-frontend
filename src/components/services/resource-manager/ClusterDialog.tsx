import React from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
} from "@mui/material";

import Cluster from "../../../interfaces/Cluster.ts";

interface ClusterDialogProps {
    cluster: Cluster | null;
    onClose: () => void;
    onSubmit: (cluster: Cluster) => void;
}

export default function ClusterDialog({
    cluster,
    onClose,
    onSubmit,
}: ClusterDialogProps): React.ReactElement {
    const [edit, setEdit] = React.useState<Cluster | null>(cluster);

    React.useEffect(() => {
        setEdit(cluster);
    }, [cluster]);

    function updateCluster(changes: Partial<Cluster>): void {
        if (edit === null) {
            return;
        }

        setEdit({
            ...edit,
            ...changes,
        });
    }

    return (
        <Dialog
            open={cluster !== null}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>
                {edit === null || edit.id.length === 0 ? "Add" : "Edit"} cluster
            </DialogTitle>

            <DialogContent>
                {edit !== null && (
                    <Stack spacing={2} sx={{ mt: 2 }}>
                        <TextField
                            variant="outlined"
                            label="ID"
                            value={edit.id}
                            disabled={edit._id !== undefined}
                            onChange={(e) =>
                                updateCluster({
                                    id: e.currentTarget.value,
                                })
                            }
                        />

                        <TextField
                            variant="outlined"
                            label="Name"
                            value={edit.name}
                            onChange={(e) =>
                                updateCluster({
                                    name: e.currentTarget.value,
                                })
                            }
                        />
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                variant="outlined"
                                label="Status"
                                value={edit.is_active ? "active" : "inactive"}
                                onChange={(e) =>
                                    updateCluster({
                                        is_active: e.target.value === "active",
                                    })
                                }
                            >
                                <MenuItem value="active">active</MenuItem>
                                <MenuItem value="inactive">inactive</MenuItem>
                            </Select>
                        </FormControl>
                    </Stack>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>

                <Button
                    variant="contained"
                    onClick={() => {
                        if (edit !== null) {
                            onSubmit(edit);
                        }
                    }}
                >
                    Submit
                </Button>
            </DialogActions>
        </Dialog>
    );
}

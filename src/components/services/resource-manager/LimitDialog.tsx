import React from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
} from "@mui/material";

import Limit from "../../../interfaces/Limit.ts";

interface LimitDialogProps {
    limit: Limit | null;
    onClose: () => void;
    onSubmit: (limit: Limit) => void;
}

export default function LimitDialog({
    limit,
    onClose,
    onSubmit,
}: LimitDialogProps): React.ReactElement {
    const [edit, setEdit] = React.useState<Limit | null>(limit);

    React.useEffect(() => {
        setEdit(limit);
    }, [limit]);

    function updateLimit(changes: Partial<Limit>): void {
        if (edit === null) {
            return;
        }

        setEdit({
            ...edit,
            ...changes,
        });
    }

    return (
        <Dialog open={limit !== null} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                {edit === null || edit.id.length === 0 ? "Add" : "Edit"} limit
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
                                updateLimit({
                                    id: e.currentTarget.value,
                                })
                            }
                        />

                        <TextField
                            variant="outlined"
                            label="Name"
                            value={edit.name}
                            onChange={(e) =>
                                updateLimit({
                                    name: e.currentTarget.value,
                                })
                            }
                        />

                        <TextField
                            variant="outlined"
                            label="Displayed unit"
                            value={edit.display_unit ?? ""}
                            onChange={(e) =>
                                updateLimit({
                                    display_unit: e.currentTarget.value,
                                })
                            }
                        />

                        <TextField
                            variant="outlined"
                            label="Displayed unit factor"
                            type="number"
                            slotProps={{
                                htmlInput: {
                                    step: "0.01",
                                },
                            }}
                            value={edit.display_unit_factor}
                            onChange={(e) =>
                                updateLimit({
                                    display_unit_factor: Number(
                                        e.currentTarget.value
                                    ),
                                })
                            }
                        />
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

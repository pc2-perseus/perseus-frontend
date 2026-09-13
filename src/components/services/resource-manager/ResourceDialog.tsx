import React from "react";
import {
    Autocomplete,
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

import Resource from "../../../interfaces/Resource.ts";
import DecimalTextField from "../../DecimalTextField.tsx";

import {
    scaledDecimalInputToNumber,
    scaledValueToDecimalString,
} from "../../../utils/decimalUnits.ts";

import { resourceBoundsErrors } from "./resourceUtils.ts";

interface ResourceDialogProps {
    resource: Resource | null;
    resources: Resource[];
    onClose: () => void;
    onSubmit: (resource: Resource) => void;
}

export default function ResourceDialog({
    resource,
    resources,
    onClose,
    onSubmit,
}: ResourceDialogProps): React.ReactElement {
    const [edit, setEdit] = React.useState<Resource | null>(resource);

    React.useEffect(() => {
        setEdit(resource);
    }, [resource]);

    function updateResource(changes: Partial<Resource>): void {
        if (edit === null) {
            return;
        }

        setEdit({
            ...edit,
            ...changes,
        });
    }

    const { minMaxError, defaultValueError } = resourceBoundsErrors(edit);

    const parentResources = resources.filter(
        (r) => r.cluster_id === edit?.cluster_id && r._id !== edit?._id
    );

    return (
        <Dialog
            open={resource !== null}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>
                {edit === null || edit.id.length === 0 ? "Add" : "Edit"}{" "}
                resource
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
                                updateResource({
                                    id: e.currentTarget.value,
                                })
                            }
                        />

                        <TextField
                            variant="outlined"
                            label="Cluster ID"
                            value={edit.cluster_id}
                            disabled
                        />

                        <FormControl fullWidth>
                            <InputLabel>Type</InputLabel>

                            <Select
                                variant="outlined"
                                label="Type"
                                value={edit.resource_type}
                                onChange={(e) =>
                                    updateResource({
                                        resource_type: e.target.value as
                                            "cumulative" | "snapshot",
                                    })
                                }
                            >
                                <MenuItem value="cumulative">
                                    cumulative
                                </MenuItem>

                                <MenuItem value="snapshot">snapshot</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            variant="outlined"
                            label="Name"
                            value={edit.name}
                            onChange={(e) =>
                                updateResource({
                                    name: e.currentTarget.value,
                                })
                            }
                        />

                        <TextField
                            variant="outlined"
                            label="Displayed unit"
                            value={edit.display_unit ?? ""}
                            onChange={(e) =>
                                updateResource({
                                    display_unit: e.currentTarget.value,
                                })
                            }
                        />

                        <TextField
                            variant="outlined"
                            label="Displayed unit factor"
                            type="number"
                            inputProps={{
                                step: "0.01",
                            }}
                            value={edit.display_unit_factor}
                            onChange={(e) =>
                                updateResource({
                                    display_unit_factor: Number(
                                        e.currentTarget.value
                                    ),
                                })
                            }
                        />

                        <FormControl fullWidth>
                            <InputLabel>Parent</InputLabel>

                            <Select
                                variant="outlined"
                                label="Parent"
                                value={edit.parent_oid ?? ""}
                                onChange={(e) =>
                                    updateResource({
                                        parent_oid:
                                            e.target.value === ""
                                                ? null
                                                : String(e.target.value),
                                    })
                                }
                            >
                                <MenuItem value="">
                                    <em>None</em>
                                </MenuItem>

                                {parentResources.map((parent) => (
                                    <MenuItem
                                        key={parent._id}
                                        value={parent._id}
                                    >
                                        {parent.name}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Autocomplete
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Default partitions"
                                    helperText="Press enter to add a new partition"
                                />
                            )}
                            options={[]}
                            freeSolo
                            value={edit.default_partitions}
                            fullWidth
                            multiple
                            onChange={(_, values) =>
                                updateResource({
                                    default_partitions: values as string[],
                                })
                            }
                        />

                        <Autocomplete
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Trackable resources"
                                    helperText="Press enter to add a new trackable resource"
                                />
                            )}
                            options={[]}
                            freeSolo
                            value={edit.trackable_resources}
                            fullWidth
                            multiple
                            onChange={(_, values) =>
                                updateResource({
                                    trackable_resources: values as string[],
                                })
                            }
                        />

                        <DecimalTextField
                            variant="outlined"
                            label={`Minimum${
                                edit.display_unit
                                    ? ` (${edit.display_unit})`
                                    : ""
                            }`}
                            value={
                                edit.minimum === null ||
                                edit.minimum === undefined
                                    ? ""
                                    : scaledValueToDecimalString(
                                          edit.minimum,
                                          edit.display_unit_factor
                                      )
                            }
                            onValueChange={(value) =>
                                updateResource({
                                    minimum:
                                        value === ""
                                            ? null
                                            : scaledDecimalInputToNumber(
                                                  value,
                                                  edit.display_unit_factor
                                              ),
                                })
                            }
                            error={minMaxError !== null}
                            helperText={minMaxError ?? undefined}
                            fullWidth
                        />

                        <DecimalTextField
                            variant="outlined"
                            label={`Maximum${
                                edit.display_unit
                                    ? ` (${edit.display_unit})`
                                    : ""
                            }`}
                            value={
                                edit.maximum === null ||
                                edit.maximum === undefined
                                    ? ""
                                    : scaledValueToDecimalString(
                                          edit.maximum,
                                          edit.display_unit_factor
                                      )
                            }
                            onValueChange={(value) =>
                                updateResource({
                                    maximum:
                                        value === ""
                                            ? null
                                            : scaledDecimalInputToNumber(
                                                  value,
                                                  edit.display_unit_factor
                                              ),
                                })
                            }
                            error={minMaxError !== null}
                            helperText={minMaxError ?? undefined}
                            fullWidth
                        />

                        <DecimalTextField
                            variant="outlined"
                            label={`Default value${
                                edit.display_unit
                                    ? ` (${edit.display_unit})`
                                    : ""
                            }`}
                            value={
                                edit.default_value === null ||
                                edit.default_value === undefined
                                    ? ""
                                    : scaledValueToDecimalString(
                                          edit.default_value,
                                          edit.display_unit_factor
                                      )
                            }
                            onValueChange={(value) =>
                                updateResource({
                                    default_value:
                                        value === ""
                                            ? null
                                            : scaledDecimalInputToNumber(
                                                  value,
                                                  edit.display_unit_factor
                                              ),
                                })
                            }
                            error={defaultValueError !== null}
                            helperText={defaultValueError ?? undefined}
                            fullWidth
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
                    disabled={
                        minMaxError !== null || defaultValueError !== null
                    }
                >
                    Submit
                </Button>
            </DialogActions>
        </Dialog>
    );
}

// React imports
import React from "react";

// MUI imports
import {
    Autocomplete,
    Button,
    MenuItem,
    Select,
    TableCell,
    TableRow,
    TextField,
} from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers";

// Icon imports
import DeleteIcon from "@mui/icons-material/Delete";

// Custom imports
import ResourceValue from "../../../interfaces/ResourceValue.ts";
import Resource from "../../../interfaces/Resource.ts";
import resourceMatch from "../../../utils/resourceMatch.ts";
import Cluster from "../../../interfaces/Cluster.ts";
import clusterMatch from "../../../utils/clusterMatch.ts";

// Other imports
import dayjs, { Dayjs } from "dayjs";
import ResourcePriority from "../../../interfaces/ResourcePriority.ts";
import DecimalTextField from "../../DecimalTextField.tsx";
import {
    decimalInputToNumber,
    scaledDecimalInputToNumber,
    scaledValueToDecimalString,
} from "../../../utils/decimalUnits.ts";
import clampResourceValue from "../../../utils/clampResourceValue.ts";

export default function ResourceCardRow({
    value,
    index,
    resources,
    clusters,
    priorities,
    onChange,
    onDelete,
    isSmallScreen,
}: {
    value: ResourceValue;
    index: number;
    resources: Resource[];
    clusters: Cluster[];
    priorities: ResourcePriority[];
    onChange: (value: ResourceValue, index: number) => void;
    onDelete: (index: number) => void;
    isSmallScreen: boolean;
}): React.ReactElement {
    const resource: Resource | undefined = resourceMatch(value, resources);
    const [valueClampWarning, setValueClampWarning] = React.useState<
        "minimum" | "maximum" | null
    >(null);
    const cluster: Cluster | undefined = clusterMatch(
        value,
        resources,
        clusters
    );
    return (
        <TableRow>
            <TableCell>{resource?.name}</TableCell>
            <TableCell>{cluster?.name}</TableCell>
            <TableCell>
                {value.compute_project_id === null
                    ? "-"
                    : value.compute_project_id}
            </TableCell>
            <TableCell sx={{ maxWidth: "17em" }}>
                <DateTimePicker
                    label=""
                    value={dayjs(value.start)}
                    timezone="UTC"
                    slotProps={{
                        textField: { size: "small", fullWidth: true },
                    }}
                    onChange={(newValue: Dayjs | null) => {
                        if (newValue !== null) {
                            value.start = newValue.toDate().toISOString();
                            onChange(value, index);
                        }
                    }}
                />
            </TableCell>
            <TableCell sx={{ maxWidth: "17em" }}>
                <DateTimePicker
                    label=""
                    value={dayjs(value.end)}
                    timezone="UTC"
                    slotProps={{
                        textField: { size: "small", fullWidth: true },
                    }}
                    onChange={(newValue: Dayjs | null) => {
                        if (newValue !== null) {
                            value.end = newValue.toDate().toISOString();
                            onChange(value, index);
                        }
                    }}
                />
            </TableCell>
            <TableCell>
                <Autocomplete
                    renderInput={(params) => (
                        <TextField {...params} label="" size="small" />
                    )}
                    size="small"
                    multiple
                    value={value.partitions}
                    options={[]}
                    onChange={(_, values: string[] | null) => {
                        if (values === null) {
                            values = [];
                        }
                        value.partitions = values;
                        onChange(value, index);
                    }}
                    freeSolo
                    fullWidth
                />
            </TableCell>
            <TableCell>
                <Select
                    variant="outlined"
                    size="small"
                    value={value.priority}
                    onChange={(e) => {
                        value.priority = Number(e.target.value);
                        onChange(value, index);
                    }}
                    fullWidth
                >
                    {priorities.filter((p) => p.value === value.priority)
                        .length === 0 && (
                        <MenuItem value={value.priority}>unknown</MenuItem>
                    )}

                    {priorities.map((priority: ResourcePriority) => {
                        return (
                            <MenuItem key={priority._id} value={priority.value}>
                                {priority.priority_id}
                            </MenuItem>
                        );
                    })}
                </Select>
            </TableCell>
            <TableCell>
                <DecimalTextField
                    sx={{ minWidth: "90px" }}
                    label={resource?.display_unit}
                    value={
                        resource !== undefined
                            ? scaledValueToDecimalString(
                                  value.value,
                                  resource.display_unit_factor
                              )
                            : value.value.toString()
                    }
                    size="small"
                    slotProps={{}}
                    onValueChange={(newValue: string) => {
                        const enteredValue =
                            resource === undefined
                                ? decimalInputToNumber(newValue)
                                : scaledDecimalInputToNumber(
                                      newValue,
                                      resource.display_unit_factor
                                  );
                        setValueClampWarning(
                            resource?.maximum !== null &&
                                resource?.maximum !== undefined &&
                                enteredValue > resource.maximum
                                ? "maximum"
                                : resource?.minimum !== null &&
                                    resource?.minimum !== undefined &&
                                    enteredValue < resource.minimum
                                  ? "minimum"
                                  : null
                        );
                        value.value = clampResourceValue(
                            enteredValue,
                            resource
                        );
                        onChange(value, index);
                    }}
                    helperText={
                        valueClampWarning !== null && resource !== undefined
                            ? valueClampWarning === "maximum"
                                ? `Value is too high. The max value is ${scaledValueToDecimalString(resource.maximum ?? 0, resource.display_unit_factor)}. Automatically set to max value.`
                                : `Value is too low. The minimum value is ${scaledValueToDecimalString(resource.minimum ?? 0, resource.display_unit_factor)}. Automatically set to minimum value.`
                            : undefined
                    }
                    error={valueClampWarning !== null}
                    fullWidth
                />
            </TableCell>
            <TableCell>
                <Button
                    size={isSmallScreen ? "medium" : "small"}
                    color="error"
                    fullWidth={isSmallScreen}
                    onClick={() => {
                        onDelete(index);
                    }}
                >
                    <DeleteIcon />
                </Button>
            </TableCell>
        </TableRow>
    );
}

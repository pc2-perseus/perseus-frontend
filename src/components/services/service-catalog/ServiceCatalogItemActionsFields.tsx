import React from "react";
import {
    Alert,
    Checkbox,
    FormControlLabel,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import ServiceCatalogAction from "../../../interfaces/serviceCatalog/ServiceCatalogAction.ts";
import { SERVICE_CATALOG_ACTION_TYPES } from "../../../interfaces/serviceCatalog/ServiceCatalogActionType.ts";
import ServiceCatalogActionType from "../../../interfaces/serviceCatalog/ServiceCatalogActionType.ts";

const KNOWN_ACTION_TYPES: readonly ServiceCatalogActionType[] =
    SERVICE_CATALOG_ACTION_TYPES;

const EMPTY_ACTIONS: readonly ServiceCatalogAction[] = [];

interface KnownActionFormState {
    selected: boolean;
    description: string;
    url: string;
    existingActions: ServiceCatalogAction[];
}

export interface ServiceCatalogItemActionsFormState {
    knownActions: Record<ServiceCatalogActionType, KnownActionFormState>;
    unknownActions: ServiceCatalogAction[];
}

interface ServiceCatalogItemActionsFieldsProps {
    availableActions?: readonly ServiceCatalogAction[];
    open: boolean;
    serviceId: string | null;
    onChange?: (state: ServiceCatalogItemActionsFormState) => void;
}

function isKnownActionType(
    actionType: ServiceCatalogAction["action_type"]
): actionType is ServiceCatalogActionType {
    return (KNOWN_ACTION_TYPES as readonly string[]).includes(actionType);
}

function createInitialState(
    availableActions: readonly ServiceCatalogAction[]
): ServiceCatalogItemActionsFormState {
    const knownActions = {} as Record<
        ServiceCatalogActionType,
        KnownActionFormState
    >;

    KNOWN_ACTION_TYPES.forEach((actionType: ServiceCatalogActionType) => {
        const existingActions: ServiceCatalogAction[] = availableActions.filter(
            (action: ServiceCatalogAction) => action.action_type === actionType
        );
        const firstAction: ServiceCatalogAction | undefined =
            existingActions[0];
        const initialUrl: string =
            typeof firstAction?.data === "string" ? firstAction.data : "";

        knownActions[actionType] = {
            selected: firstAction !== undefined,
            description: firstAction?.description ?? "",
            url: initialUrl,
            existingActions,
        };
    });

    return {
        knownActions,
        unknownActions: availableActions.filter(
            (action: ServiceCatalogAction) =>
                !isKnownActionType(action.action_type)
        ),
    };
}

export default function ServiceCatalogItemActionsFields({
    availableActions = EMPTY_ACTIONS,
    open,
    serviceId,
    onChange,
}: ServiceCatalogItemActionsFieldsProps): React.ReactElement {
    const [formState, setFormState] =
        React.useState<ServiceCatalogItemActionsFormState>(() =>
            createInitialState(availableActions)
        );

    React.useEffect(() => {
        if (open) {
            setFormState(createInitialState(availableActions));
        }
    }, [availableActions, open, serviceId]);

    React.useEffect(() => {
        onChange?.(formState);
    }, [formState, onChange]);

    const updateAction = (
        actionType: ServiceCatalogActionType,
        update: Partial<KnownActionFormState>
    ): void => {
        setFormState((currentState: ServiceCatalogItemActionsFormState) => ({
            ...currentState,
            knownActions: {
                ...currentState.knownActions,
                [actionType]: {
                    ...currentState.knownActions[actionType],
                    ...update,
                },
            },
        }));
    };

    return (
        <Stack spacing={1.5}>
            <Typography variant="subtitle1">Available actions</Typography>
            {formState.unknownActions.length > 0 ? (
                <Alert severity="warning">
                    This service has unsupported action types that will be
                    preserved:{" "}
                    {formState.unknownActions
                        .map((action) => action.action_type)
                        .join(", ")}
                    .
                </Alert>
            ) : null}
            {KNOWN_ACTION_TYPES.map((actionType: ServiceCatalogActionType) => {
                const action: KnownActionFormState =
                    formState.knownActions[actionType];
                const requiresDetails: boolean =
                    actionType === "OPEN" || actionType === "CLUSTER_USAGE";
                const descriptionLabel: string = "Description";
                const urlLabel: string =
                    actionType === "OPEN" ? "URL" : "Documentation URL";
                const isDescriptionEmpty: boolean =
                    requiresDetails &&
                    action.selected &&
                    action.description.trim() === "";
                const isUrlEmpty: boolean =
                    requiresDetails &&
                    action.selected &&
                    action.url.trim() === "";

                return (
                    <Stack key={actionType} spacing={1}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={action.selected}
                                    onChange={(event) =>
                                        updateAction(actionType, {
                                            selected: event.target.checked,
                                        })
                                    }
                                />
                            }
                            label={actionType}
                        />
                        {requiresDetails && action.selected ? (
                            <Stack spacing={1.5} sx={{ pl: 4 }}>
                                <TextField
                                    label={descriptionLabel}
                                    value={action.description}
                                    onChange={(event) =>
                                        updateAction(actionType, {
                                            description:
                                                event.currentTarget.value,
                                        })
                                    }
                                    error={isDescriptionEmpty}
                                    helperText={
                                        isDescriptionEmpty
                                            ? "Description is required."
                                            : "Text describing this action for users, PIs, and PCs."
                                    }
                                    multiline
                                    minRows={3}
                                    required
                                    fullWidth
                                />
                                <TextField
                                    label={urlLabel}
                                    value={action.url}
                                    onChange={(event) =>
                                        updateAction(actionType, {
                                            url: event.currentTarget.value,
                                        })
                                    }
                                    error={isUrlEmpty}
                                    helperText={
                                        actionType === "OPEN"
                                            ? isUrlEmpty
                                                ? "URL is required. You can include {{project_oid}}, {{compute_project_id}}, and {{username}}."
                                                : "You can include {{project_oid}}, {{compute_project_id}}, and {{username}} in the URL."
                                            : isUrlEmpty
                                              ? "Documentation URL is required."
                                              : "URL for documentation explaining how to use this service on the cluster."
                                    }
                                    required
                                    fullWidth
                                    autoComplete="off"
                                />
                            </Stack>
                        ) : null}
                    </Stack>
                );
            })}
        </Stack>
    );
}

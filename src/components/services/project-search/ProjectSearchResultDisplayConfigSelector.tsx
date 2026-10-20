import React from "react";

import {
    Checkbox,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Menu,
    TextField,
} from "@mui/material";

import ProjectSearchResultDisplayConfig from "../../../interfaces/ProjectSearchResultDisplayConfig.ts";

const configOptions: {
    key: keyof ProjectSearchResultDisplayConfig;
    label: string;
}[] = [
    { key: "source", label: "Source" },
    { key: "abbreviationTitle", label: "Abbreviation / Title" },
    { key: "isActive", label: "Is active" },
    { key: "currentStates", label: "Current states" },
    { key: "principalInvestigator", label: "Principal Investigator" },
    { key: "personOfContact", label: "Person of Contact" },
    { key: "start", label: "Start" },
    { key: "end", label: "End" },
    { key: "affiliation", label: "Affiliation" },
];

export default function ProjectSearchResultDisplayConfigSelector({
    config,
    updateConfig,
}: {
    config: ProjectSearchResultDisplayConfig;
    updateConfig: (config: ProjectSearchResultDisplayConfig) => void;
}): React.ReactElement {
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    const enabledCount = configOptions.filter(({ key }) => config[key]).length;

    return (
        <>
            <TextField
                label="Result fields"
                value={`${enabledCount} selected`}
                onClick={(event) => setAnchor(event.currentTarget)}
                InputProps={{ readOnly: true }}
                sx={{
                    minWidth: 170,
                    minHeight: 56,
                    input: { cursor: "pointer" },
                }}
            />
            <Menu
                open={anchor !== null}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                sx={{ "& .MuiList-root": { py: 0 } }}
            >
                <List dense sx={{ py: 0 }}>
                    {configOptions.map(({ key, label }) => (
                        <ListItem key={key} sx={{ px: 0, py: 0 }}>
                            <ListItemButton
                                sx={{ px: 2, py: 0 }}
                                onClick={() => {
                                    updateConfig({
                                        ...config,
                                        [key]: !config[key],
                                    });
                                }}
                            >
                                <ListItemIcon sx={{ mr: 0 }}>
                                    <Checkbox
                                        edge="start"
                                        size="small"
                                        checked={config[key]}
                                        tabIndex={-1}
                                        disableRipple
                                    />
                                </ListItemIcon>
                                <ListItemText>{label}</ListItemText>
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>
            </Menu>
        </>
    );
}

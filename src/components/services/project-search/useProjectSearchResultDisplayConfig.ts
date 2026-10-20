import React from "react";

import ProjectSearchResultDisplayConfig from "../../../interfaces/ProjectSearchResultDisplayConfig.ts";

export const defaultProjectSearchResultDisplayConfig: ProjectSearchResultDisplayConfig =
    {
        source: true,
        abbreviationTitle: true,
        isActive: false,
        currentStates: true,
        principalInvestigator: false,
        personOfContact: false,
        start: false,
        end: false,
        affiliation: false,
    };

const projectSearchResultDisplayConfigStorageKey =
    "perseus-project-search-result-display-config";

function isProjectSearchResultDisplayConfig(
    value: unknown
): value is ProjectSearchResultDisplayConfig {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    return Object.keys(defaultProjectSearchResultDisplayConfig).every(
        (key) => typeof (value as Record<string, unknown>)[key] === "boolean"
    );
}

function loadProjectSearchResultDisplayConfig(): ProjectSearchResultDisplayConfig {
    try {
        const storedConfig = window.localStorage.getItem(
            projectSearchResultDisplayConfigStorageKey
        );
        if (storedConfig === null) {
            return defaultProjectSearchResultDisplayConfig;
        }

        const parsedConfig: unknown = JSON.parse(storedConfig);
        return isProjectSearchResultDisplayConfig(parsedConfig)
            ? parsedConfig
            : defaultProjectSearchResultDisplayConfig;
    } catch {
        return defaultProjectSearchResultDisplayConfig;
    }
}

function saveProjectSearchResultDisplayConfig(
    config: ProjectSearchResultDisplayConfig
): void {
    try {
        window.localStorage.setItem(
            projectSearchResultDisplayConfigStorageKey,
            JSON.stringify(config)
        );
    } catch {
        // Ignore unavailable storage and quota errors.
    }
}

export default function useProjectSearchResultDisplayConfig(): [
    ProjectSearchResultDisplayConfig,
    (config: ProjectSearchResultDisplayConfig) => void,
] {
    const [config, setConfig] = React.useState(
        loadProjectSearchResultDisplayConfig
    );

    function updateConfig(nextConfig: ProjectSearchResultDisplayConfig): void {
        setConfig(nextConfig);
        saveProjectSearchResultDisplayConfig(nextConfig);
    }

    return [config, updateConfig];
}

import ProjectSearchPreset from "../interfaces/ProjectSearchPreset.ts";

const PROJECT_SEARCH_PRESETS_STORAGE_KEY = "perseus-project-search-presets";

function getProjectSearchPreset(value: unknown): ProjectSearchPreset | null {
    if (typeof value !== "object" || value === null) {
        return null;
    }

    const preset = value as {
        name?: unknown;
        hash?: unknown;
        url?: unknown;
    };
    if (typeof preset.name !== "string" || preset.name.trim().length === 0) {
        return null;
    }

    let hash: string | null =
        typeof preset.hash === "string" && preset.hash.length > 0
            ? preset.hash
            : null;
    if (hash === null && typeof preset.url === "string") {
        try {
            const parsedUrl = new URL(preset.url, window.location.origin);
            if (parsedUrl.origin === window.location.origin) {
                hash = parsedUrl.hash || null;
            }
        } catch {
            return null;
        }
    }

    if (hash === null) {
        return null;
    }
    return {
        name: preset.name.trim(),
        hash: hash.startsWith("#") ? hash : `#${hash}`,
    };
}

function writeProjectSearchPresets(presets: ProjectSearchPreset[]): void {
    try {
        window.localStorage.setItem(
            PROJECT_SEARCH_PRESETS_STORAGE_KEY,
            JSON.stringify(presets)
        );
    } catch {
        return;
    }
}

export function getProjectSearchPresets(): ProjectSearchPreset[] {
    try {
        const storedPresets = window.localStorage.getItem(
            PROJECT_SEARCH_PRESETS_STORAGE_KEY
        );
        if (storedPresets === null) {
            return [];
        }

        const parsedPresets: unknown = JSON.parse(storedPresets);
        if (!Array.isArray(parsedPresets)) {
            return [];
        }

        const presets: ProjectSearchPreset[] = [];
        const names = new Set<string>();
        let migratedLegacyPresets = false;
        parsedPresets.forEach((value: unknown) => {
            const preset = getProjectSearchPreset(value);
            if (preset === null) {
                return;
            }

            const normalizedName = preset.name.toLocaleLowerCase();
            if (names.has(normalizedName)) {
                return;
            }

            names.add(normalizedName);
            presets.push(preset);
            if (
                typeof value === "object" &&
                value !== null &&
                !("hash" in value)
            ) {
                migratedLegacyPresets = true;
            }
        });
        if (migratedLegacyPresets) {
            writeProjectSearchPresets(presets);
        }
        return presets;
    } catch {
        return [];
    }
}

export function saveProjectSearchPreset(
    preset: ProjectSearchPreset
): ProjectSearchPreset[] {
    const name = preset.name.trim();
    if (name.length === 0) {
        return getProjectSearchPresets();
    }

    const presets = getProjectSearchPresets();
    const existingPresetIndex = presets.findIndex(
        (savedPreset: ProjectSearchPreset) =>
            savedPreset.name.toLocaleLowerCase() === name.toLocaleLowerCase()
    );
    const normalizedPreset: ProjectSearchPreset = {
        name,
        hash: preset.hash,
    };

    if (existingPresetIndex === -1) {
        presets.push(normalizedPreset);
    } else {
        presets[existingPresetIndex] = normalizedPreset;
    }

    writeProjectSearchPresets(presets);
    return presets;
}

export function updateProjectSearchPreset(
    preset: ProjectSearchPreset
): ProjectSearchPreset[] {
    const name = preset.name.trim();
    if (name.length === 0) {
        return getProjectSearchPresets();
    }

    const presets = getProjectSearchPresets();
    const existingPresetIndex = presets.findIndex(
        (savedPreset: ProjectSearchPreset) =>
            savedPreset.name.toLocaleLowerCase() === name.toLocaleLowerCase()
    );
    if (existingPresetIndex !== -1) {
        presets[existingPresetIndex] = { name, hash: preset.hash };
        writeProjectSearchPresets(presets);
    }
    return presets;
}

export function deleteProjectSearchPreset(name: string): ProjectSearchPreset[] {
    const normalizedName = name.trim().toLocaleLowerCase();
    const presets = getProjectSearchPresets().filter(
        (preset: ProjectSearchPreset) =>
            preset.name.toLocaleLowerCase() !== normalizedName
    );
    writeProjectSearchPresets(presets);
    return presets;
}

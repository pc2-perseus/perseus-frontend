// React imports
import React, { ChangeEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// MUI imports
import {
    Badge,
    Box,
    Button,
    Collapse,
    InputAdornment,
    TextField,
    Theme,
    useMediaQuery,
    useTheme,
} from "@mui/material";

// Icon imports
import SearchIcon from "@mui/icons-material/Search";
import FilterAltIcon from "@mui/icons-material/FilterAlt";

// Custom imports
import ProjectDetails from "../project-details/ProjectDetails.tsx";
import FilterBox from "./FilterBox.tsx";
import Project from "../../../interfaces/Project.ts";
import searchProjects from "../../../api/project-search/searchProjects.ts";
import isValueNumeric from "../../../utils/isValueNumeric.ts";

// Other imports
import _ from "lodash";
import ProjectSearchResultList from "./ProjectSearchResultList.tsx";
import LoadingBar from "../../LoadingBar.tsx";
import ProjectSearchPreset from "../../../interfaces/ProjectSearchPreset.ts";
import {
    deleteProjectSearchPreset,
    getProjectSearchPresets,
    updateProjectSearchPreset,
} from "../../../utils/projectSearchPresets.ts";
import SaveProjectSearchDialog from "./SaveProjectSearchDialog.tsx";
import ProjectSearchPresetChip from "./ProjectSearchPresetChip.tsx";
import ProjectSearchResultDisplayConfigSelector from "./ProjectSearchResultDisplayConfigSelector.tsx";
import useProjectSearchResultDisplayConfig from "./useProjectSearchResultDisplayConfig.ts";

export default function ProjectSearch({
    projectId,
}: {
    projectId?: string;
}): React.ReactElement {
    const [searchString, setSearchString] = React.useState<string>("");
    const [searchResults, updateSearchResults] = React.useState<Project[]>([]);
    const [loading, setLoading] = React.useState<boolean>(false);
    const [executeSearch, setExecuteSearch] = React.useState<boolean>(false);
    const [showFilters, setShowFilters] = React.useState<boolean>(false);
    const [showHelper, setShowHelper] = React.useState<boolean>(false);
    const [showButtonEnd, setShowButtonEnd] = React.useState<boolean>(true);
    const [filterItems, setFilterItems] = React.useState<{
        [key: string]: (boolean | string | number)[];
    }>({});
    const [appliedFilterItems, setAppliedFilterItems] = React.useState<{
        [key: string]: (boolean | string | number)[];
    }>({});
    const [activeFilters, setActiveFilters] = React.useState<number>(0);
    const [savedPresets, setSavedPresets] = React.useState<
        ProjectSearchPreset[]
    >([]);
    const [showSaveDialog, setShowSaveDialog] = React.useState<boolean>(false);
    const [presetHash, setPresetHash] = React.useState<string>("");
    const [activePreset, setActivePreset] =
        React.useState<ProjectSearchPreset | null>(null);
    const [resultDisplayConfig, updateResultDisplayConfig] =
        useProjectSearchResultDisplayConfig();

    const location = useLocation();
    const navigate = useNavigate();
    const theme: Theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
    const canSaveSearch = searchString.trim().length > 0 || activeFilters > 0;
    const hasUnappliedFilterChanges = !_.isEqual(
        filterItems,
        appliedFilterItems
    );
    const currentSearchHash = window.location.hash;
    const canUpdatePreset =
        activePreset !== null && currentSearchHash !== activePreset.hash;

    function openSaveDialog() {
        setPresetHash(window.location.hash);
        setShowSaveDialog(true);
    }

    function loadPreset(preset: ProjectSearchPreset) {
        if (preset.hash.length > 0) {
            setActivePreset(preset);
            navigate({ hash: preset.hash });
        }
    }

    function deletePreset(preset: ProjectSearchPreset) {
        setSavedPresets(deleteProjectSearchPreset(preset.name));
        if (
            activePreset?.name.toLocaleLowerCase() ===
            preset.name.toLocaleLowerCase()
        ) {
            setActivePreset(null);
        }
    }

    function updatePreset() {
        if (activePreset === null || !canUpdatePreset) {
            return;
        }
        const updatedPreset = {
            name: activePreset.name,
            hash: currentSearchHash,
        };
        const updatedPresets = updateProjectSearchPreset(updatedPreset);
        setSavedPresets(updatedPresets);
        setActivePreset(updatedPreset);
    }

    function handleSavedPreset(
        presets: ProjectSearchPreset[],
        preset: ProjectSearchPreset
    ) {
        setSavedPresets(presets);
        setActivePreset(preset);
    }

    function search(event: ChangeEvent<HTMLInputElement>) {
        setSearchString(event.currentTarget.value);
        setLoading(true);
        setExecuteSearch(false);
        window.setTimeout(() => {
            setExecuteSearch(true);
        }, 500);
    }

    function setHash(
        search: string = searchString,
        filters: { [key: string]: (boolean | string | number)[] } = filterItems
    ) {
        if (search.length === 0 && _.keys(filters).length === 0) {
            history.replaceState(
                "",
                document.title,
                window.location.pathname + window.location.search
            );
            return;
        }
        window.location.hash = "#" + search;
        if (_.keys(filters).length > 0) {
            window.location.hash =
                search +
                ";" +
                _.keys(filters)
                    .map((key) => key + "=" + filters[key].join(","))
                    .join(";");
        }
    }

    function execute(
        search: string,
        filters: {
            [key: string]: (boolean | string | number)[];
        },
        force: boolean = false
    ) {
        setActiveFilters(_.keys(filters).length);
        setHash(search, filters);
        if (
            !force &&
            searchString.length === 0 &&
            _.keys(filterItems).length === 0
        ) {
            updateSearchResults([]);
            setLoading(false);
            return;
        }
        searchProjects(search, filters).then((response: Project[]) => {
            updateSearchResults(response);
            setLoading(false);
        });
    }

    function applyFilters() {
        setLoading(true);
        setAppliedFilterItems(JSON.parse(JSON.stringify(filterItems)));
        execute(searchString, filterItems);
    }

    React.useEffect(() => {
        setSavedPresets(getProjectSearchPresets());
        
        let decodedHash = location.hash.replace(/^#/, "");
        try {
            decodedHash = decodeURIComponent(decodedHash);
        } catch {
            // Keep malformed legacy hashes usable as entered.
        }
        const [hashVal, ...setFilters] = decodedHash.split(";");

        const restoredFilters: {
            [key: string]: (boolean | string | number)[];
        } = {};
        setFilters.forEach((item: string) => {
            const [key, valueString] = item.split("=");
            if (key.length === 0 || valueString === undefined) {
                return;
            }
            restoredFilters[key] = valueString
                .split(",")
                .map((value: string) => {
                    if (value === "true") {
                        return true;
                    } else if (value === "false") {
                        return false;
                    } else if (isValueNumeric(value)) {
                        return Number(value);
                    }
                    return value;
                });
        });
        setSearchString(hashVal);
        setFilterItems(restoredFilters);
        setAppliedFilterItems(restoredFilters);
        setActiveFilters(_.keys(restoredFilters).length);

        if (
            hashVal.trim().length === 0 &&
            _.keys(restoredFilters).length === 0
        ) {
            updateSearchResults([]);
            return;
        } else {
            setLoading(true);
            execute(hashVal, restoredFilters, true);
        }
    }, [location.hash]);

    React.useEffect(() => {
        if (executeSearch) {
            execute(searchString, filterItems);
        }
    }, [executeSearch]);

    React.useEffect(() => {
        setHash();
    }, [searchString]);

    if (projectId !== undefined) {
        return <ProjectDetails projectId={projectId} />;
    }
    return (
        <>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: "5px",
                }}
            >
                <TextField
                    label="Search"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon />
                            </InputAdornment>
                        ),
                    }}
                    variant="outlined"
                    onChange={search}
                    value={searchString}
                    sx={{
                        flexGrow: 1,
                        "& .MuiInputBase-root": {
                            minHeight: 56,
                        },
                    }}
                />
                <Box sx={{ position: "relative" }}>
                    <Badge
                        badgeContent={activeFilters}
                        color="primary"
                        sx={{ height: "100%", width: "100%" }}
                    >
                        <Button
                            variant="contained"
                            onClick={() => {
                                if (showHelper) {
                                    setShowFilters(false);
                                } else {
                                    setShowButtonEnd(false);
                                    setShowHelper(true);
                                }
                            }}
                            sx={{
                                width: isSmallScreen ? "100%" : undefined,
                                minHeight: 56,
                                borderColor:
                                    theme.palette.mode === "light"
                                        ? "rgba(0, 0, 0, 0.23)"
                                        : undefined,
                                borderWidth:
                                    theme.palette.mode === "light"
                                        ? "1px"
                                        : undefined,
                                borderStyle:
                                    theme.palette.mode === "light"
                                        ? "solid"
                                        : undefined,
                                borderBottom: !showButtonEnd
                                    ? "none"
                                    : undefined,
                                backgroundColor:
                                    theme.palette.mode === "light"
                                        ? theme.palette.background.default
                                        : "rgba(144, 202, 249, 0.16)",
                                color: theme.palette.text.secondary,
                                boxShadow: "none",
                                borderBottomLeftRadius: !showButtonEnd
                                    ? "0px"
                                    : undefined,
                                borderBottomRightRadius: !showButtonEnd
                                    ? "0px"
                                    : undefined,
                                height: "100%",
                                ":hover": {
                                    backgroundColor:
                                        "rgba(144, 202, 249, 0.16)",
                                    boxShadow: "none",
                                },
                                ":active": {
                                    boxShadow: "none",
                                },
                            }}
                            disableRipple
                        >
                            <FilterAltIcon />
                        </Button>
                    </Badge>

                    <Collapse
                        in={showHelper}
                        addEndListener={() => {
                            setShowFilters(showHelper);
                            if (!showHelper) {
                                window.setTimeout(() => {
                                    setShowButtonEnd(true);
                                }, 200);
                            }
                        }}
                        timeout={220}
                    >
                        <Box
                            sx={{
                                backgroundColor:
                                    theme.palette.mode === "light"
                                        ? theme.palette.background.default
                                        : "rgba(144, 202, 249, 0.16)",
                                position: "absolute",
                                mt: "0px",
                                height:
                                    theme.palette.mode === "light"
                                        ? "6px"
                                        : "5px",
                                width: "100%",
                                borderColor:
                                    theme.palette.mode === "light"
                                        ? "rgba(0, 0, 0, 0.23)"
                                        : undefined,
                                borderWidth:
                                    theme.palette.mode === "light"
                                        ? "1px"
                                        : undefined,
                                borderStyle:
                                    theme.palette.mode === "light"
                                        ? "solid"
                                        : undefined,
                                borderTop: "none",
                                borderBottomColor:
                                    theme.palette.mode === "light"
                                        ? theme.palette.background.default
                                        : undefined,
                                //borderBottomWidth: "5px",
                            }}
                        />
                    </Collapse>
                </Box>
                <ProjectSearchResultDisplayConfigSelector
                    config={resultDisplayConfig}
                    updateConfig={updateResultDisplayConfig}
                />
            </Box>

            {!showFilters && savedPresets.length > 0 ? (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                    {savedPresets.map((preset: ProjectSearchPreset) => (
                        <ProjectSearchPresetChip
                            key={preset.name}
                            preset={preset}
                            active={
                                activePreset?.name.toLocaleLowerCase() ===
                                preset.name.toLocaleLowerCase()
                            }
                            onLoad={loadPreset}
                            onDelete={deletePreset}
                        />
                    ))}
                </Box>
            ) : null}

            <FilterBox
                open={showFilters}
                filters={filterItems}
                setFilters={setFilterItems}
                applyFilters={applyFilters}
                onTransitionEnd={() => {
                    setShowHelper(showFilters);
                }}
                isSmallScreen={isSmallScreen}
                canSaveSearch={canSaveSearch}
                onSaveSearch={openSaveDialog}
                canUpdatePreset={canUpdatePreset}
                hasActivePreset={activePreset !== null}
                hasUnappliedFilterChanges={hasUnappliedFilterChanges}
                onUpdatePreset={updatePreset}
                disabled={
                    (searchString.length === 0 &&
                        _.keys(filterItems).length === 0) ||
                    (_.keys(filterItems).length === 0 && activeFilters === 0)
                }
            />

            {showFilters && savedPresets.length > 0 ? (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                    {savedPresets.map((preset: ProjectSearchPreset) => (
                        <ProjectSearchPresetChip
                            key={preset.name}
                            preset={preset}
                            active={
                                activePreset?.name.toLocaleLowerCase() ===
                                preset.name.toLocaleLowerCase()
                            }
                            onLoad={loadPreset}
                            onDelete={deletePreset}
                        />
                    ))}
                </Box>
            ) : null}

            <SaveProjectSearchDialog
                open={showSaveDialog}
                hash={presetHash}
                presets={savedPresets}
                onClose={() => setShowSaveDialog(false)}
                onSaved={handleSavedPreset}
            />

            <Box
                sx={{
                    display: loading ? "block" : "none",
                    width: "100%",
                    mt: 1,
                }}
            >
                <LoadingBar />
            </Box>
            <Box sx={{ display: loading ? "none" : "block" }}>
                <ProjectSearchResultList
                    searchResults={searchResults}
                    displayConfig={resultDisplayConfig}
                    isSearchActive={
                        searchString.length > 0 || activeFilters > 0
                    }
                />
            </Box>
        </>
    );
}

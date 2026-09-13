// React imports
import React from "react";

// MUI imports
import {
    Box,
    Button,
    CircularProgress,
    Collapse,
    Grid,
    Theme,
    useTheme,
} from "@mui/material";

// Custom imports
import SearchFilter from "../../../interfaces/SearchFilter.ts";
import WorkflowSearchFilter from "./WorkflowSearchFilter.tsx";

export default function FilterBox({
    availableTags,
    open,
    filters,
    setFilters,
    onTransitionEnd,
    isSmallScreen,
}: {
    availableTags: string[];
    open: boolean;
    filters: {
        [key: string]: (boolean | string | number)[];
    };
    setFilters: (filters: {
        [key: string]: (boolean | string | number)[];
    }) => void;
    onTransitionEnd: () => void;
    isSmallScreen: boolean;
}): React.ReactElement {
    const [searchFilters, setSearchFilters] = React.useState<SearchFilter[]>(
        []
    );

    const [activeFilters, setActiveFilters] = React.useState<{
        [key: string]: (boolean | string | number)[];
    }>(filters);

    const [executeReset, setExecuteReset] = React.useState<boolean>(false);

    const theme: Theme = useTheme();

    /**
     * Resets all filters
     */
    function reset() {
        setFilters({});
        setActiveFilters({});
        setExecuteReset(true);
    }

    /**
     * Updates available filters based on tags
     */
    React.useEffect(() => {
        setSearchFilters([
            {
                _id: null,
                files: {},
                file_tags: {},
                filter_id: "tags",
                name: "Tags",
                options: availableTags.map((tag: string) => {
                    return { label: tag, value: tag };
                }),
            },
        ]);
    }, [availableTags]);

    React.useEffect(() => {
        if (executeReset) {
            setExecuteReset(false);
        }
    }, [executeReset]);

    return (
        <Collapse
            in={open}
            sx={{
                borderColor:
                    theme.palette.mode === "light"
                        ? "rgba(0, 0, 0, 0.23)"
                        : undefined,
                borderWidth: theme.palette.mode === "light" ? "1px" : undefined,
                borderStyle:
                    theme.palette.mode === "light" ? "solid" : undefined,
                borderTopLeftRadius: "4px",
                borderBottomLeftRadius: "4px",
                borderBottomRightRadius: "4px",
                mt: "5px",
                backgroundColor:
                    theme.palette.mode === "light"
                        ? theme.palette.background.default
                        : "rgba(144, 202, 249, 0.16)",
            }}
            addEndListener={onTransitionEnd}
        >
            <Box sx={{ p: 1.5 }}>
                {searchFilters.length === 0 ? (
                    <Box sx={{ textAlign: "center", width: "100%" }}>
                        <CircularProgress color="inherit" />
                    </Box>
                ) : (
                    <>
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            {searchFilters.map((filter: SearchFilter) => {
                                return (
                                    <Grid
                                        size={{ xs: 12, md: 6, lg: 4, xl: 3 }}
                                        key={filter.filter_id}
                                    >
                                        <WorkflowSearchFilter
                                            name={filter.name}
                                            options={filter.options}
                                            preset={
                                                filter.filter_id in
                                                activeFilters
                                                    ? activeFilters[
                                                          filter.filter_id
                                                      ]
                                                    : undefined
                                            }
                                            updateFilter={(
                                                values:
                                                    | (
                                                          | boolean
                                                          | string
                                                          | number
                                                      )[]
                                                    | undefined
                                            ) => {
                                                if (values === undefined) {
                                                    delete activeFilters[
                                                        filter.filter_id
                                                    ];
                                                } else {
                                                    activeFilters[
                                                        filter.filter_id
                                                    ] = values;
                                                }
                                                setActiveFilters(
                                                    JSON.parse(
                                                        JSON.stringify(
                                                            activeFilters
                                                        )
                                                    )
                                                );
                                            }}
                                            executeReset={executeReset}
                                        />
                                    </Grid>
                                );
                            })}
                        </Grid>
                        <Box
                            sx={{
                                mt: 1.5,
                                display: "flex",
                                flexDirection: { xs: "column", sm: "row" },
                                gap: "8px",
                                justifyContent: "flex-end",
                            }}
                        >
                            <Button onClick={reset} size="small">
                                Reset
                            </Button>
                            <Button
                                variant="contained"
                                onClick={() => setFilters(activeFilters)}
                                size="small"
                                fullWidth={isSmallScreen}
                            >
                                Apply
                            </Button>
                        </Box>
                    </>
                )}
            </Box>
        </Collapse>
    );
}

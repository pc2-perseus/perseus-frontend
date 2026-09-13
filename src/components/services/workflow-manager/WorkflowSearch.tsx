import React, { ChangeEvent } from "react";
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
import SearchIcon from "@mui/icons-material/Search";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import _ from "lodash";
import FilterBox from "./FilterBox.tsx";
import isValueNumeric from "../../../utils/isValueNumeric.ts";

export default function WorkflowSearch({
    availableTags,
    handleSearch,
}: {
    availableTags: string[];
    handleSearch: (
        search: string,
        filters: {
            [key: string]: (boolean | string | number)[];
        }
    ) => void;
}): React.ReactElement {
    const [initialLoad, setInitialLoad] = React.useState<boolean>(true);

    const [searchString, setSearchString] = React.useState<string>("");

    const [showFilters, setShowFilters] = React.useState<boolean>(false);
    const [showHelper, setShowHelper] = React.useState<boolean>(false);
    const [showButtonEnd, setShowButtonEnd] = React.useState<boolean>(true);
    const [filterItems, setFilterItems] = React.useState<{
        [key: string]: (boolean | string | number)[];
    }>({});

    const theme: Theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

    function search(event: ChangeEvent<HTMLInputElement>) {
        setSearchString(event.currentTarget.value);
    }

    React.useEffect(() => {
        if (initialLoad) {
            return;
        }

        if (searchString.length === 0 && _.keys(filterItems).length === 0) {
            history.replaceState(
                "",
                document.title,
                window.location.pathname + window.location.search
            );
            handleSearch(searchString, filterItems);
            return;
        }
        window.location.hash = "#" + searchString;
        if (_.keys(filterItems).length > 0) {
            window.location.hash =
                searchString +
                ";" +
                _.keys(filterItems)
                    .map((key) => key + "=" + filterItems[key].join(","))
                    .join(";");
        }

        handleSearch(searchString, filterItems);
    }, [searchString, filterItems]);

    React.useEffect(() => {
        const [hashVal, ...setFilters] = location.hash
            .replace("#", "")
            .split(";");
        setSearchString(hashVal);
        setFilters.forEach((item: string) => {
            const [key, valueString] = item.split("=");
            filterItems[key] = valueString.split(",").map((value: string) => {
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
        setFilterItems(JSON.parse(JSON.stringify(filterItems)));

        /*if (hashVal.trim().length === 0 && _.keys(filterItems).length === 0) {
            updateSearchResults([]);
            return;
        } else {
            setLoading(true);
            execute(hashVal, filterItems, true);
        }*/

        setInitialLoad(false);
    }, []);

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
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon />
                                </InputAdornment>
                            ),
                        },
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
                        badgeContent={_.keys(filterItems).length}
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
                            }}
                        />
                    </Collapse>
                </Box>
            </Box>
            <FilterBox
                availableTags={availableTags}
                open={showFilters}
                filters={filterItems}
                setFilters={setFilterItems}
                onTransitionEnd={() => {
                    setShowHelper(showFilters);
                }}
                isSmallScreen={isSmallScreen}
            />
        </>
    );
}

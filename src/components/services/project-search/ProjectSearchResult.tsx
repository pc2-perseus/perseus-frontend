// React imports
import React from "react";
import { useNavigate } from "react-router-dom";

// MUI imports
import {
    Box,
    Card,
    CardActionArea,
    CardContent,
    Chip,
    Skeleton,
    Theme,
    Typography,
    useMediaQuery,
    useTheme,
} from "@mui/material";

// Custom imports
import { projectTypeColor } from "../../../utils/projectTypeColor.ts";
import Project from "../../../interfaces/Project.ts";
import ConfigContext from "../../../contexts/ConfigContext.ts";
import FrontendConfiguration from "../../../interfaces/FrontendConfiguration.ts";
import { stateTypeColor } from "../../../utils/stateTypeColor.ts";
import { stateTypeName } from "../../../utils/stateTypeName.ts";
import isProjectArchived from "../../../utils/isProjectArchived.ts";
import isoToLocaleString from "../../../utils/isoToLocaleString.ts";
import ProjectSearchResultDisplayConfig from "../../../interfaces/ProjectSearchResultDisplayConfig.ts";
import { ProjectSearchResultAdditionalData } from "./useProjectSearchResultAdditionalData.ts";

export default function ProjectSearchResult({
    project,
    isEdge,
    isSelected = false,
    displayConfig,
    additionalData,
}: {
    project: Project;
    isEdge?: "top" | "bottom" | "both";
    isSelected?: boolean;
    displayConfig: ProjectSearchResultDisplayConfig;
    additionalData: ProjectSearchResultAdditionalData;
}): React.ReactElement {
    const theme: Theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
    const navigate = useNavigate();

    const frontendConfig: FrontendConfiguration | null =
        React.useContext(ConfigContext);

    const isArchived: boolean = isProjectArchived(project);
    const principalInvestigator =
        project.principal_investigator_id === null
            ? null
            : additionalData.people[project.principal_investigator_id];
    const personOfContact =
        project.person_of_contact_id === null
            ? null
            : additionalData.people[project.person_of_contact_id];
    const affiliation =
        project.affiliation_id === null
            ? null
            : additionalData.affiliations[project.affiliation_id];
    const principalInvestigatorLoading =
        project.principal_investigator_id !== null &&
        principalInvestigator === undefined;
    const personOfContactLoading =
        project.person_of_contact_id !== null && personOfContact === undefined;
    const affiliationLoading =
        project.affiliation_id !== null && affiliation === undefined;

    function unavailable(): React.ReactElement {
        return <i>not available</i>;
    }

    function loading(): React.ReactElement {
        return <Skeleton variant="text" width={100} />;
    }

    function affiliationName(): React.ReactNode {
        if (affiliationLoading) {
            return loading();
        }
        if (affiliation === null || affiliation === undefined) {
            return unavailable();
        }
        if (affiliation.organization !== null) {
            return affiliation.institute === null
                ? affiliation.organization.name
                : `${affiliation.organization.name} (${affiliation.institute.name})`;
        }
        return affiliation.institute === null
            ? unavailable()
            : affiliation.institute.name;
    }

    function valueOrUnavailable(value: string | null): React.ReactNode {
        return value === null || value.length === 0 ? unavailable() : value;
    }

    function personName(person: typeof principalInvestigator): React.ReactNode {
        if (person === undefined || person === null) {
            return unavailable();
        }
        const name = `${person.firstname} ${person.lastname}`.trim();
        return name.length === 0 ? unavailable() : name;
    }

    const stateBackgroundColors: (string | undefined)[] = Array(
        project.state_machine.current_states.length
    ).fill(undefined);
    const stateNames: string[] = project.state_machine.current_states.map(
        (stateId: string) => stateTypeName(stateId, frontendConfig)
    );
    project.state_machine.current_states.forEach(
        (stateId: string, index: number) => {
            stateBackgroundColors[index] = stateTypeColor(
                stateId,
                frontendConfig
            );
        }
    );

    return (
        <Card
            variant="outlined"
            sx={{
                background: isSelected
                    ? theme.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(0, 0, 0, 0.08)"
                    : isArchived && theme.palette.mode === "dark"
                      ? theme.palette.grey["800"]
                      : undefined,
                opacity: isSelected ? undefined : isArchived ? 0.5 : undefined,
                borderTopRightRadius:
                    isEdge === "top" || isEdge === "both" ? undefined : "0px",
                borderBottomRightRadius:
                    isEdge === "bottom" || isEdge === "both"
                        ? undefined
                        : "0px",
                borderBottom:
                    isEdge === "bottom" ||
                    isEdge === "both" ||
                    (isArchived && theme.palette.mode === "light" && isSelected)
                        ? undefined
                        : "none",
            }}
        >
            <CardActionArea
                onClick={() => {
                    navigate("/ProjectSearch/" + project._id);
                }}
            >
                <CardContent sx={{ p: 0 }}>
                    <Box
                        sx={{
                            display: { xs: "flex", sm: "grid" },
                            flexDirection: "column",
                            gridTemplateColumns: {
                                sm: "auto minmax(0, 1fr) auto",
                            },
                            gridTemplateRows: { sm: "auto auto" },
                        }}
                    >
                        <Box
                            sx={{
                                gridColumn: { sm: 1 },
                                gridRow: { sm: "1 / -1" },
                                writingMode: isSmallScreen
                                    ? "horizontal-tb"
                                    : "vertical-lr",
                                transform: isSmallScreen
                                    ? "none"
                                    : "scale(-1, -1)",
                                textAlign: "center",
                                fontSize: isSmallScreen ? "0.8rem" : "19px",
                                px: 1,
                                py: isSmallScreen ? 0.5 : 1,
                                background: projectTypeColor(
                                    project.project_type,
                                    frontendConfig
                                ),
                            }}
                        >
                            {project.project_type === null
                                ? "unknown"
                                : project.project_type}
                        </Box>
                        <Box
                            sx={{
                                gridColumn: { sm: 2 },
                                gridRow: { sm: 1 },
                                py: 1,
                                ml: 1,
                                flexGrow: 2,
                                minWidth: 0,
                            }}
                        >
                            {displayConfig.source ? (
                                <Typography
                                    sx={{ fontSize: 14 }}
                                    color="text.secondary"
                                    gutterBottom
                                >
                                    {project.source === null ? (
                                        unavailable()
                                    ) : (
                                        <>
                                            #{project.source.foreign_id} (
                                            {project.source.name})
                                        </>
                                    )}
                                </Typography>
                            ) : null}
                            {displayConfig.abbreviationTitle ? (
                                <Typography
                                    variant={isSmallScreen ? "h6" : "h5"}
                                    component="div"
                                >
                                    {valueOrUnavailable(
                                        project.abbreviation || project.title
                                    )}
                                </Typography>
                            ) : null}
                            {displayConfig.isActive ? (
                                <Chip
                                    label={
                                        project.is_active
                                            ? "active"
                                            : "inactive"
                                    }
                                    size="small"
                                    color={
                                        project.is_active ? "success" : "error"
                                    }
                                    sx={{ mt: 0.5 }}
                                />
                            ) : null}
                        </Box>
                        <Box
                            sx={{
                                gridColumn: { sm: 3 },
                                gridRow: { sm: 1 },
                                pt: isSmallScreen ? 0 : "8px",
                                pr: "6px",
                                pb: isSmallScreen ? 1 : 0,
                                pl: isSmallScreen ? 1 : 0,
                                display: "flex",
                                flexDirection: isSmallScreen ? "row" : "column",
                                flexWrap: "wrap",
                                gap: "5px",
                            }}
                        >
                            {displayConfig.currentStates
                                ? project.state_machine.current_states
                                      .length === 0
                                    ? unavailable()
                                    : project.state_machine.current_states.map(
                                          (stateId: string, index: number) => (
                                              <Chip
                                                  key={stateId}
                                                  label={stateNames[index]}
                                                  size="small"
                                                  sx={{
                                                      backgroundColor:
                                                          stateBackgroundColors[
                                                              index
                                                          ],
                                                  }}
                                              />
                                          )
                                      )
                                : null}
                        </Box>
                        <Box
                            sx={{
                                gridColumn: { sm: "2 / -1" },
                                gridRow: { sm: 2 },
                                flexGrow: 2,
                                minWidth: 0,
                            }}
                        >
                            {(displayConfig.principalInvestigator ||
                                displayConfig.personOfContact ||
                                displayConfig.start ||
                                displayConfig.end) && (
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns: isSmallScreen
                                            ? "1fr"
                                            : "minmax(0, 1fr) minmax(0, 1fr)",
                                        gap: "4px 16px",
                                        px: 1,
                                        pb: 1,
                                    }}
                                >
                                    {displayConfig.principalInvestigator ? (
                                        <Typography variant="body2">
                                            Principal Investigator:{" "}
                                            {principalInvestigatorLoading
                                                ? loading()
                                                : personName(
                                                      principalInvestigator
                                                  )}
                                        </Typography>
                                    ) : null}
                                    {displayConfig.start ? (
                                        <Typography variant="body2">
                                            Start:{" "}
                                            {project.start === null
                                                ? unavailable()
                                                : isoToLocaleString(
                                                      project.start
                                                  )}
                                        </Typography>
                                    ) : null}
                                    {displayConfig.personOfContact ? (
                                        <Typography variant="body2">
                                            Person of Contact:{" "}
                                            {personOfContactLoading
                                                ? loading()
                                                : personName(personOfContact)}
                                        </Typography>
                                    ) : null}
                                    {displayConfig.end ? (
                                        <Typography variant="body2">
                                            End:{" "}
                                            {project.end === null
                                                ? unavailable()
                                                : isoToLocaleString(
                                                      project.end
                                                  )}
                                        </Typography>
                                    ) : null}
                                </Box>
                            )}
                            {displayConfig.affiliation ? (
                                <Typography
                                    variant="body2"
                                    sx={{ px: 1, pb: 1 }}
                                >
                                    Affiliation: {affiliationName()}
                                </Typography>
                            ) : null}
                        </Box>
                    </Box>
                </CardContent>
            </CardActionArea>
        </Card>
    );
}

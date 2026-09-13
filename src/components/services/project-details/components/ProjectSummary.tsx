import React from "react";
import { Link } from "react-router-dom";
import {
    Box,
    Button,
    Chip,
    IconButton,
    Theme,
    Typography,
} from "@mui/material";
import ReadMoreIcon from "@mui/icons-material/ReadMore";
import EditIcon from "@mui/icons-material/Edit";
import AddNote from "./AddNote.tsx";
import Project from "../../../../interfaces/Project.ts";
import Institute from "../../../../interfaces/Institute.ts";
import Organization from "../../../../interfaces/Organization.ts";
import ScientificField from "../../../../interfaces/ScientificField.ts";
import FrontendConfiguration from "../../../../interfaces/FrontendConfiguration.ts";
import Funding from "../../../../interfaces/Funding.ts";
import { stateTypeName } from "../../../../utils/stateTypeName.ts";
import { projectTypeColor } from "../../../../utils/projectTypeColor.ts";
import renderGenericFields from "../utils/renderGenericFIelds.tsx";

interface ProjectSummaryProps {
    project: Project;
    affiliation: {
        institute: Institute | null;
        organization: Organization | null;
    };
    predecessor: Project | null;
    followup: Project | null;
    frontendConfig: FrontendConfiguration | null;
    isSmallScreen: boolean;
    showNoteActions: boolean;
    showEditButton: boolean;
    theme: Theme;
    onOpenDetails: () => void;
    onNavigateToProject: (projectId: string) => void;
    onSubmitNote: (note: string) => void;
}

function renderProjectLink(
    project: Project,
    theme: Theme,
    onNavigateToProject: (projectId: string) => void
): React.ReactElement | null {
    if (project._id === null) {
        return null;
    }

    const projectId = project._id;

    return (
        <a
            href={`/ProjectSearch/${projectId}`}
            onClick={(event) => {
                event.preventDefault();
                onNavigateToProject(projectId);
            }}
            style={{
                textDecoration: "none",
                color: theme.palette.primary.main,
            }}
        >
            #{project.source?.foreign_id} ({project.source?.name})
        </a>
    );
}

export default function ProjectSummary({
    project,
    affiliation,
    predecessor,
    followup,
    frontendConfig,
    isSmallScreen,
    showNoteActions,
    showEditButton,
    theme,
    onOpenDetails,
    onNavigateToProject,
    onSubmitNote,
}: ProjectSummaryProps): React.ReactElement {
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                gap: 2,
            }}
        >
            <Box>
                <Typography
                    sx={{ fontSize: 14 }}
                    color="text.secondary"
                    gutterBottom
                >
                    {project.source === null ? (
                        "source information unavailable"
                    ) : (
                        <>
                            #{project.source.foreign_id} ({project.source.name})
                        </>
                    )}
                </Typography>
                <Typography
                    variant={isSmallScreen ? "h6" : "h5"}
                    component="div"
                >
                    {project.abbreviation === null && project.title === null
                        ? "no title or abbreviation available"
                        : ""}
                    {project.abbreviation
                        ? project.abbreviation
                        : project.title}
                </Typography>
                <Typography
                    sx={{ fontSize: 14 }}
                    color="text.secondary"
                    gutterBottom
                >
                    {project.abbreviation ? project.title : ""}
                </Typography>

                <Box sx={{ mt: 1, overflowX: "auto" }}>
                    <table>
                        <tbody>
                            <tr>
                                <td>Call:&nbsp;&nbsp;</td>
                                <td>
                                    {project.call === null ? (
                                        <i>not available</i>
                                    ) : (
                                        project.call
                                    )}
                                </td>
                            </tr>
                            <tr>
                                <td>Type:&nbsp;&nbsp;</td>
                                <td>
                                    {project.project_type === null
                                        ? "unknown"
                                        : project.project_type}
                                </td>
                            </tr>
                            <tr>
                                <td>Affiliation:&nbsp;&nbsp;</td>
                                <td>
                                    {affiliation.institute === null ||
                                    affiliation.organization === null ? (
                                        <i>not available</i>
                                    ) : (
                                        <>
                                            {affiliation.organization.name} (
                                            {affiliation.institute.name})
                                        </>
                                    )}
                                </td>
                            </tr>
                            <tr>
                                <td>Current state(s):&nbsp;&nbsp;</td>
                                <td>
                                    {project.state_machine.current_states
                                        .map((state) =>
                                            stateTypeName(state, frontendConfig)
                                        )
                                        .join(", ")}
                                </td>
                            </tr>
                            {predecessor === null ? null : (
                                <tr>
                                    <td>Predecessor:&nbsp;&nbsp;</td>
                                    <td>
                                        {renderProjectLink(
                                            predecessor,
                                            theme,
                                            onNavigateToProject
                                        )}
                                    </td>
                                </tr>
                            )}
                            {followup === null ? null : (
                                <tr>
                                    <td>Followup:&nbsp;&nbsp;</td>
                                    <td>
                                        {renderProjectLink(
                                            followup,
                                            theme,
                                            onNavigateToProject
                                        )}
                                    </td>
                                </tr>
                            )}
                            <tr>
                                <td>Start:&nbsp;&nbsp;</td>
                                <td>
                                    {project.start === null ? (
                                        <i>no date available</i>
                                    ) : (
                                        new Date(project.start).toUTCString()
                                    )}
                                </td>
                            </tr>
                            <tr>
                                <td>End:&nbsp;&nbsp;</td>
                                <td>
                                    {project.end === null ? (
                                        <i>no date available</i>
                                    ) : (
                                        new Date(project.end).toUTCString()
                                    )}
                                </td>
                            </tr>
                            {renderGenericFields(
                                "Scientific fields",
                                project.scientific_fields,
                                (field: ScientificField) => (
                                    <>
                                        {field.subject_id} ({field.name})
                                    </>
                                ),
                                (field, index) => field._id ?? index
                            )}
                            {renderGenericFields(
                                "Funding",
                                project.funding,
                                (funding: Funding) => (
                                    <>
                                        {funding.agency} ({funding.identifier})
                                    </>
                                ),
                                (funding, index) => funding._id ?? index
                            )}
                        </tbody>
                    </table>
                </Box>
            </Box>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    alignItems: { xs: "stretch", sm: "flex-end" },
                }}
            >
                <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                    <Chip
                        label={
                            project.project_type === null
                                ? "unknown"
                                : project.project_type
                        }
                        sx={{
                            background: projectTypeColor(
                                project.project_type,
                                frontendConfig
                            ),
                        }}
                    />
                    <Box>
                        <IconButton
                            aria-label="read more"
                            sx={{ mt: 1.5 }}
                            onClick={onOpenDetails}
                        >
                            <ReadMoreIcon />
                        </IconButton>
                    </Box>
                </Box>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        width: { xs: "100%", sm: "auto" },
                        gap: 1,
                    }}
                >
                    {showNoteActions ? (
                        <AddNote onSubmit={onSubmitNote} />
                    ) : null}
                    {showEditButton ? (
                        <Link
                            to={`/ProjectEdit/${project._id}`}
                            style={{
                                textDecoration: "none",
                                color: "inherit",
                            }}
                        >
                            <Button
                                variant="contained"
                                aria-label="edit"
                                sx={{ mt: 0 }}
                                startIcon={<EditIcon />}
                                fullWidth={isSmallScreen}
                            >
                                Edit
                            </Button>
                        </Link>
                    ) : null}
                </Box>
            </Box>
        </Box>
    );
}

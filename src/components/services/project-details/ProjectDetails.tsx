import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Theme, useMediaQuery, useTheme } from "@mui/material";
import { getProjectEditCheck } from "../../../api/getProjectEdit.ts";
import postPublication from "../../../api/postPublication.ts";
import postDatabaseItemFile from "../../../api/postDatabaseItemFile.ts";
import postProjectFile from "../../../api/postProjectFile.ts";
import PageBackdrop from "../../PageBackdrop.tsx";
import ResourceValue from "../../../interfaces/ResourceValue.ts";
import LimitValue from "../../../interfaces/LimitValue.ts";
import ComputeProjectList from "./compute-projects/ComputeProjectList.tsx";
import ComputeProject from "../../../interfaces/ComputeProject.ts";
import Cluster from "../../../interfaces/Cluster.ts";
import Limit from "../../../interfaces/Limit.ts";
import Resource from "../../../interfaces/Resource.ts";
import getResourceManagerData from "../../../api/getResourceManagerData.ts";
import ResourceLimitTable from "./ResourceLimitTable.tsx";
import blockComputeProjectResource from "../../../api/compute-projects/blockComputeProjectResource.ts";
import unblockComputeProjectResource from "../../../api/compute-projects/unblockComputeProjectResource.ts";
import checkServicePermission from "../../../api/checkServicePermission.ts";
import ResourceValueOverwrite from "../../../interfaces/ResourceValueOverwrite.ts";
import addResourceOverwrite from "../../../api/compute-projects/addResourceOverwrite.ts";
import LimitValueOverwrite from "../../../interfaces/LimitValueOverwrite.ts";
import addLimitOverwrite from "../../../api/compute-projects/addLimitOverwrite.ts";
import addComputeProject from "../../../api/compute-projects/addComputeProject.ts";
import editComputeProject from "../../../api/compute-projects/editComputeProject.ts";
import addNote from "../../../api/compute-projects/addNote.ts";
import getProject from "../../../api/project-details/getProject.ts";
import Project from "../../../interfaces/Project.ts";
import Institute from "../../../interfaces/Institute.ts";
import Organization from "../../../interfaces/Organization.ts";
import getAffiliationsData from "../../../api/getAffiliationsData.ts";
import Person from "../../../interfaces/Person.ts";
import getPersonDetails from "../../../api/person-search/getPersonDetails.ts";
import getPredecessor from "../../../api/project-details/getPredecessor.ts";
import getFollowup from "../../../api/project-details/getFollowup.ts";
import LoadingBar from "../../LoadingBar.tsx";
import ResourcePriority from "../../../interfaces/ResourcePriority.ts";
import getPriorities from "../../../api/resource-priorities/getPriorities.ts";
import ConfigContext from "../../../contexts/ConfigContext.ts";
import FrontendConfiguration from "../../../interfaces/FrontendConfiguration.ts";
import AuthContext, { AuthContextData } from "../../../contexts/AuthContext.ts";
import ProjectDescriptionDialog from "./components/ProjectDescriptionDialog.tsx";
import ProjectEventHistory from "./components/ProjectEventHistory.tsx";
import ProjectFilesAccordion from "./components/ProjectFilesAccordion.tsx";
import ProjectPublicationsAccordion from "./components/ProjectPublicationsAccordion.tsx";
import ProjectSourceAccordion from "./components/ProjectSourceAccordion.tsx";
import ProjectStateMachineAccordion from "./components/ProjectStateMachineAccordion.tsx";
import ProjectSummary from "./components/ProjectSummary.tsx";
import ResponsibleUsersAccordion from "./components/ResponsibleUsersAccordion.tsx";
import ProjectPublicInformationAccordion from "./components/ProjectPublicInformationAccordion.tsx";
import WorkflowSubscriptions from "./workflow-subscriptions/WorkflowSubscriptions.tsx";
import ServiceCatalogAvailableItems from "./ServiceCatalogAvailableItems.tsx";

export default function ProjectDetails({
    projectId,
}: {
    projectId: string;
}): React.ReactElement {
    const theme: Theme = useTheme();
    const navigate = useNavigate();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
    const frontendConfig: FrontendConfiguration | null =
        React.useContext(ConfigContext);
    const authContextData: AuthContextData | null =
        React.useContext(AuthContext);

    const [project, setProject] = React.useState<Project | null>(null);
    const [clusters, setClusters] = React.useState<Cluster[]>([]);
    const [resources, setResources] = React.useState<Resource[]>([]);
    const [limits, setLimits] = React.useState<Limit[]>([]);
    const [priorities, setPriorities] = React.useState<ResourcePriority[]>([]);
    const [affiliation, setAffiliation] = React.useState<{
        institute: Institute | null;
        organization: Organization | null;
    }>({ institute: null, organization: null });
    const [principalInvestigator, setPrincipalInvestigator] =
        React.useState<Person | null>(null);
    const [personOfContact, setPersonOfContact] = React.useState<Person | null>(
        null
    );
    const [predecessor, setPredecessor] = React.useState<Project | null>(null);
    const [followup, setFollowup] = React.useState<Project | null>(null);
    const [openDetails, updateOpenDetails] = React.useState<boolean>(false);
    const [showEditButton, updateShowEditButton] =
        React.useState<boolean>(false);
    const [showOverrideActions, updateShowOverrideActions] =
        React.useState<boolean>(false);
    const [showNoteActions, updateShowNoteActions] =
        React.useState<boolean>(false);
    const [showBackdrop, setShowBackdrop] = React.useState<boolean>(false);

    function refreshProject() {
        getProject(projectId).then((result: Project | null) => {
            setProject(result);
        });
    }

    function addPublication(publication: {
        type: "bibtex" | "doi";
        content: string;
        abstract?: string | null;
    }) {
        setShowBackdrop(true);
        postPublication(
            project === null || project._id === null ? "" : project._id,
            publication
        ).then((result) => {
            if (result) {
                setProject(null);
                setShowBackdrop(false);
                refreshProject();
            } else {
                setShowBackdrop(false);
            }
        });
    }

    function uploadFile(file: File, tags: string[]) {
        setShowBackdrop(true);
        postProjectFile(file, projectId, tags).then((result) => {
            if (result) {
                setProject(null);
                setShowBackdrop(false);
                refreshProject();
            } else {
                setShowBackdrop(false);
            }
        });
    }

    function uploadPublicInformationFile(file: File, tags: string[]) {
        if (project === null || project.public_information == null) {
            return;
        }

        setShowBackdrop(true);
        const uploadPromise =
            project.public_information._id != null
                ? postDatabaseItemFile(
                      file,
                      project.public_information._id,
                      tags
                  )
                : postProjectFile(file, projectId, [
                      "public-information-image",
                      ...tags,
                  ]);

        uploadPromise.then((result) => {
            if (result) {
                setProject(null);
                setShowBackdrop(false);
                refreshProject();
            } else {
                setShowBackdrop(false);
            }
        });
    }

    function submitResourceOverwrite(
        resourceValue: ResourceValue,
        overwrite: ResourceValueOverwrite
    ) {
        setShowBackdrop(true);
        addResourceOverwrite(projectId, resourceValue, overwrite).then(
            (result: boolean) => {
                if (result) {
                    refreshProject();
                    setShowBackdrop(false);
                } else {
                    setShowBackdrop(false);
                }
            }
        );
    }

    function blockResource(resourceValue: ResourceValue) {
        setShowBackdrop(true);
        blockComputeProjectResource(projectId, resourceValue).then(
            (result: boolean) => {
                if (result) {
                    refreshProject();
                    setShowBackdrop(false);
                } else {
                    setShowBackdrop(false);
                }
            }
        );
    }

    function unblockResource(resourceValue: ResourceValue) {
        setShowBackdrop(true);
        unblockComputeProjectResource(projectId, resourceValue).then(
            (result: boolean) => {
                if (result) {
                    refreshProject();
                    setShowBackdrop(false);
                } else {
                    setShowBackdrop(false);
                }
            }
        );
    }

    function submitLimitOverwrite(
        limitValue: LimitValue,
        overwrite: LimitValueOverwrite
    ) {
        setShowBackdrop(true);
        addLimitOverwrite(projectId, limitValue, overwrite).then(
            (result: boolean) => {
                if (result) {
                    refreshProject();
                    setShowBackdrop(false);
                } else {
                    setShowBackdrop(false);
                }
            }
        );
    }

    function submitNewNote(note: string) {
        setShowBackdrop(true);
        addNote(projectId, note).then((result: boolean) => {
            if (result) {
                refreshProject();
                setShowBackdrop(false);
            } else {
                setShowBackdrop(false);
            }
        });
    }

    function updateComputeProject(
        computeProject: ComputeProject,
        isNew: boolean,
        resourceChanges: { phase: string; resourceId: string; value: number }[],
        limitChanges: { phase: string; limitId: string; value: number }[]
    ) {
        setShowBackdrop(true);
        if (isNew) {
            addComputeProject(projectId, computeProject).then(
                (result: boolean) => {
                    if (result) {
                        refreshProject();
                    }
                    setShowBackdrop(false);
                }
            );
        } else {
            const resourceChangesParam = resourceChanges.map(
                (resourceChange: {
                    phase: string;
                    resourceId: string;
                    value: number;
                }) => {
                    const phaseSplit: string[] =
                        resourceChange.phase.split("-");

                    return {
                        start: new Date(Number(phaseSplit[0])).toISOString(),
                        end: new Date(Number(phaseSplit[1])).toISOString(),
                        resourceId: resourceChange.resourceId,
                        value: resourceChange.value,
                    };
                }
            );

            const limitChangesParam = limitChanges.map(
                (limitChange: {
                    phase: string;
                    limitId: string;
                    value: number;
                }) => {
                    const phaseSplit: string[] = limitChange.phase.split("-");

                    return {
                        start: new Date(Number(phaseSplit[0])).toISOString(),
                        end: new Date(Number(phaseSplit[1])).toISOString(),
                        limitId: limitChange.limitId,
                        value: limitChange.value,
                    };
                }
            );

            editComputeProject(
                projectId,
                computeProject,
                resourceChangesParam,
                limitChangesParam
            ).then((result: boolean) => {
                if (result) {
                    refreshProject();
                }
                setShowBackdrop(false);
            });
        }
    }

    function fetchAll() {
        setProject(null);
        getPredecessor(projectId).then((result: Project | null) => {
            setPredecessor(result);
        });
        getFollowup(projectId).then((result: Project | null) => {
            setFollowup(result);
        });
        getProject(projectId).then((result: Project | null) => {
            if (result !== null && result.principal_investigator_id !== null) {
                getPersonDetails(result.principal_investigator_id).then(
                    (personResult: Person | null) => {
                        setPrincipalInvestigator(personResult);
                    }
                );
            }
            if (result !== null && result.person_of_contact_id !== null) {
                getPersonDetails(result.person_of_contact_id).then(
                    (personResult: Person | null) => {
                        setPersonOfContact(personResult);
                    }
                );
            }
            if (result !== null && result.affiliation_id !== null) {
                getAffiliationsData([result.affiliation_id]).then(
                    (affiliationResult: {
                        institutes: Institute[];
                        organizations: Organization[];
                    }) => {
                        if (
                            affiliationResult.institutes.length > 0 &&
                            affiliationResult.organizations.length > 0
                        ) {
                            setAffiliation({
                                institute: affiliationResult.institutes[0],
                                organization:
                                    affiliationResult.organizations[0],
                            });
                        }
                        setProject(result);
                    }
                );
            } else {
                setProject(result);
            }
        });
    }

    React.useEffect(() => {
        setProject(null);
        getResourceManagerData().then(
            (result: {
                clusters: Cluster[];
                resources: Resource[];
                limits: Limit[];
            }) => {
                setClusters(result.clusters);
                setResources(result.resources);
                setLimits(result.limits);
            }
        );
        getPriorities().then((data: ResourcePriority[]) => setPriorities(data));
        getProjectEditCheck().then((result: boolean) => {
            updateShowEditButton(result);
        });
        checkServicePermission("ComputeProjectManager").then(
            (result: boolean) => {
                updateShowOverrideActions(result);
            }
        );
        checkServicePermission("Notes").then((result: boolean) => {
            updateShowNoteActions(result);
        });
        fetchAll();
    }, [projectId]);

    React.useEffect(() => {
        if (project === null) {
            return;
        } else if (
            project.abbreviation !== null &&
            project.abbreviation.trim().length > 0
        ) {
            document.title = `${project.abbreviation} - PERSEUS`;
        } else if (project.source !== null) {
            document.title = `#${project.source.foreign_id} (${project.source.name}) - PERSEUS`;
        } else if (project.title !== null && project.title.trim().length > 0) {
            document.title = `${project.title} - PERSEUS`;
        }
    }, [project]);

    if (project === null) {
        return <LoadingBar />;
    }

    const combinedFiles: { [key: string]: string } = {
        ...(project.files as { [key: string]: string }),
        ...(project.public_information?.files ?? {}),
    };

    const combinedFileTags: { [key: string]: string[] } = {
        ...(project.file_tags as { [key: string]: string[] }),
        ...(project.public_information?.file_tags ?? {}),
    };

    return (
        <>
            <ProjectSummary
                project={project}
                affiliation={affiliation}
                predecessor={predecessor}
                followup={followup}
                frontendConfig={frontendConfig}
                isSmallScreen={isSmallScreen}
                showNoteActions={showNoteActions}
                showEditButton={showEditButton}
                theme={theme}
                onOpenDetails={() => {
                    updateOpenDetails(true);
                }}
                onNavigateToProject={(nextProjectId: string) => {
                    navigate(`/ProjectSearch/${nextProjectId}`);
                    setProject(null);
                }}
                onSubmitNote={submitNewNote}
            />
            <ProjectEventHistory
                project={project}
                frontendConfig={frontendConfig}
                isSmallScreen={isSmallScreen}
                currentUsername={authContextData?.username}
            />
            <Box sx={{ my: 3 }}>
                <ComputeProjectList
                    projectId={projectId}
                    clusters={clusters}
                    resources={resources}
                    limits={limits}
                    priorities={priorities}
                    computeProjects={project.compute_projects}
                    grantedResources={project.granted_resources}
                    grantedLimits={project.granted_limits}
                    onResourceBlock={blockResource}
                    onResourceUnblock={unblockResource}
                    onResourceOverwriteAdd={submitResourceOverwrite}
                    onResourceOverwriteEdit={submitResourceOverwrite}
                    onLimitOverwriteAdd={submitLimitOverwrite}
                    onLimitOverwriteEdit={submitLimitOverwrite}
                    onComputeProjectEdit={updateComputeProject}
                    showOverrideActions={showOverrideActions}
                />
            </Box>
            <Box sx={{ my: 3 }}>
                <WorkflowSubscriptions projectId={projectId} />
            </Box>
            <Box sx={{ my: 3 }}>
                <ResourceLimitTable
                    projectId={projectId}
                    clusters={clusters}
                    resources={resources}
                    limits={limits}
                    requestedResources={project.requested_resources}
                    grantedResources={project.granted_resources}
                    requestedLimits={project.requested_limits}
                    grantedLimits={project.granted_limits}
                />
            </Box>
            <ServiceCatalogAvailableItems projectId={projectId} />
            <ResponsibleUsersAccordion
                principalInvestigator={principalInvestigator}
                personOfContact={personOfContact}
                theme={theme}
            />
            <ProjectPublicInformationAccordion
                publicInformation={project.public_information}
                fileTags={project.file_tags as { [key: string]: string[] }}
                onUploadFile={uploadPublicInformationFile}
            />
            <ProjectPublicationsAccordion
                publications={project.publications}
                onAddPublication={addPublication}
                currentUserName={authContextData?.name ?? ""}
                currentOrganizationName={affiliation.organization?.name ?? ""}
            />
            <ProjectFilesAccordion
                files={combinedFiles}
                fileTags={combinedFileTags}
                onUploadFile={uploadFile}
            />
            <ProjectStateMachineAccordion graph={project.state_machine.graph} />
            <ProjectSourceAccordion project={project} />
            <ProjectDescriptionDialog
                project={project}
                open={openDetails}
                onClose={() => {
                    updateOpenDetails(false);
                }}
            />
            <PageBackdrop open={showBackdrop} />
        </>
    );
}

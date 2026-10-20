import React from "react";

import getAffiliationsData from "../../../api/getAffiliationsData.ts";
import getPersonDetails from "../../../api/person-search/getPersonDetails.ts";
import Institute from "../../../interfaces/Institute.ts";
import Organization from "../../../interfaces/Organization.ts";
import Person from "../../../interfaces/Person.ts";
import Project from "../../../interfaces/Project.ts";
import ProjectSearchResultDisplayConfig from "../../../interfaces/ProjectSearchResultDisplayConfig.ts";

export interface ProjectSearchResultAdditionalData {
    people: Record<string, Person | null>;
    affiliations: Record<
        string,
        { institute: Institute | null; organization: Organization | null }
    >;
}

const personRequests = new Map<string, Promise<Person | null>>();
const affiliationRequests = new Map<
    string,
    Promise<{ institutes: Institute[]; organizations: Organization[] }>
>();

function getCachedPerson(personId: string): Promise<Person | null> {
    if (!personRequests.has(personId)) {
        personRequests.set(
            personId,
            getPersonDetails(personId).catch(() => null)
        );
    }
    return personRequests.get(personId) as Promise<Person | null>;
}

function getCachedAffiliation(affiliationId: string): Promise<{
    institutes: Institute[];
    organizations: Organization[];
}> {
    if (!affiliationRequests.has(affiliationId)) {
        affiliationRequests.set(
            affiliationId,
            getAffiliationsData([affiliationId]).catch(() => ({
                institutes: [],
                organizations: [],
            }))
        );
    }
    return affiliationRequests.get(affiliationId) as Promise<{
        institutes: Institute[];
        organizations: Organization[];
    }>;
}

function uniqueIds(ids: (string | null)[]): string[] {
    return Array.from(new Set(ids.filter((id): id is string => id !== null)));
}

export default function useProjectSearchResultAdditionalData(
    projects: Project[],
    displayConfig: ProjectSearchResultDisplayConfig
): ProjectSearchResultAdditionalData {
    const [additionalData, setAdditionalData] =
        React.useState<ProjectSearchResultAdditionalData>({
            people: {},
            affiliations: {},
        });

    React.useEffect(() => {
        let active = true;
        const personIds = displayConfig.principalInvestigator
            ? uniqueIds(
                  projects.map((project) => project.principal_investigator_id)
              )
            : [];
        const personOfContactIds = displayConfig.personOfContact
            ? uniqueIds(projects.map((project) => project.person_of_contact_id))
            : [];
        const affiliationIds = displayConfig.affiliation
            ? uniqueIds(projects.map((project) => project.affiliation_id))
            : [];

        Promise.all([
            Promise.all(
                [...new Set([...personIds, ...personOfContactIds])].map(
                    async (personId) =>
                        [personId, await getCachedPerson(personId)] as const
                )
            ),
            Promise.all(
                affiliationIds.map(
                    async (affiliationId) =>
                        [
                            affiliationId,
                            await getCachedAffiliation(affiliationId),
                        ] as const
                )
            ),
        ]).then(([people, affiliations]) => {
            if (!active) {
                return;
            }

            const peopleById: Record<string, Person | null> = {};
            people.forEach(([personId, person]) => {
                peopleById[personId] = person;
            });
            const affiliationsById: ProjectSearchResultAdditionalData["affiliations"] =
                {};
            affiliations.forEach(([affiliationId, result]) => {
                affiliationsById[affiliationId] = {
                    institute: result.institutes[0] ?? null,
                    organization: result.organizations[0] ?? null,
                };
            });
            setAdditionalData({
                people: peopleById,
                affiliations: affiliationsById,
            });
        });

        return () => {
            active = false;
        };
    }, [
        projects,
        displayConfig.affiliation,
        displayConfig.personOfContact,
        displayConfig.principalInvestigator,
    ]);

    return additionalData;
}

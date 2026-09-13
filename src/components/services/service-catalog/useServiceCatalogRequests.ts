import React from "react";

import getPersonDetails from "../../../api/person-search/getPersonDetails.ts";
import getProject from "../../../api/project-details/getProject.ts";
import getServiceCatalogItems from "../../../api/service-catalog/getServiceCatalogItems.ts";
import getServiceCatalogRequests from "../../../api/service-catalog/getServiceCatalogRequests.ts";
import decideServiceCatalogRequestHpcCenter from "../../../api/service-catalog/decideServiceCatalogRequestHpcCenter.ts";
import Person from "../../../interfaces/Person.ts";
import Project from "../../../interfaces/Project.ts";
import ServiceCatalogItem from "../../../interfaces/serviceCatalog/ServiceCatalogItem.ts";
import ServiceCatalogRequest from "../../../interfaces/serviceCatalog/ServiceCatalogRequest.ts";

export default function useServiceCatalogRequests(): {
    services: ServiceCatalogItem[];
    requests: ServiceCatalogRequest[];
    servicesLoading: boolean;
    requestsLoading: boolean;
    servicesError: string;
    requestsError: string;
    projectsByOid: Record<string, Project | null>;
    personsByOid: Record<string, Person | null>;
    actionLoadingRequestOid: string | null;
    actionError: string;
    requestToReject: ServiceCatalogRequest | null;
    setRequestToReject: React.Dispatch<
        React.SetStateAction<ServiceCatalogRequest | null>
    >;
    loadData: () => Promise<void>;
    decideRequest: (
        request: ServiceCatalogRequest,
        decision: boolean
    ) => Promise<void>;
} {
    const [services, setServices] = React.useState<ServiceCatalogItem[]>([]);
    const [requests, setRequests] = React.useState<ServiceCatalogRequest[]>([]);
    const [servicesLoading, setServicesLoading] = React.useState<boolean>(true);
    const [requestsLoading, setRequestsLoading] = React.useState<boolean>(true);
    const [servicesError, setServicesError] = React.useState<string>("");
    const [requestsError, setRequestsError] = React.useState<string>("");
    const [projectsByOid, setProjectsByOid] = React.useState<
        Record<string, Project | null>
    >({});
    const [personsByOid, setPersonsByOid] = React.useState<
        Record<string, Person | null>
    >({});
    const [actionLoadingRequestOid, setActionLoadingRequestOid] =
        React.useState<string | null>(null);
    const [actionError, setActionError] = React.useState<string>("");
    const [requestToReject, setRequestToReject] =
        React.useState<ServiceCatalogRequest | null>(null);

    const loadRequestRelationships = React.useCallback(
        async (loadedRequests: ServiceCatalogRequest[]): Promise<void> => {
            const projectOids: string[] = [
                ...new Set(
                    loadedRequests.map((request) => request.project_oid)
                ),
            ];
            const personOids: string[] = [
                ...new Set(
                    loadedRequests
                        .map((request) => request.person_oid)
                        .filter(
                            (personOid): personOid is string =>
                                personOid !== null
                        )
                ),
            ];

            const [projects, persons] = await Promise.all([
                Promise.all(
                    projectOids.map(async (projectOid) => [
                        projectOid,
                        await getProject(projectOid).catch(() => null),
                    ])
                ),
                Promise.all(
                    personOids.map(async (personOid) => [
                        personOid,
                        await getPersonDetails(personOid).catch(() => null),
                    ])
                ),
            ]);

            setProjectsByOid(Object.fromEntries(projects));
            setPersonsByOid(Object.fromEntries(persons));
        },
        []
    );

    const loadData = React.useCallback(async (): Promise<void> => {
        setServicesLoading(true);
        setRequestsLoading(true);
        setServicesError("");
        setRequestsError("");

        const [servicesResult, requestsResult] = await Promise.allSettled([
            getServiceCatalogItems(),
            getServiceCatalogRequests({ requests_hpc_center: true }),
        ]);

        if (servicesResult.status === "fulfilled") {
            setServices(servicesResult.value);
        } else {
            setServices([]);
            setServicesError(
                "Failed to load service catalog items. Please try again."
            );
        }

        if (requestsResult.status === "fulfilled") {
            setRequests(requestsResult.value);
            await loadRequestRelationships(requestsResult.value).catch(() => {
                setProjectsByOid({});
                setPersonsByOid({});
            });
        } else {
            setRequests([]);
            setProjectsByOid({});
            setPersonsByOid({});
            setRequestsError(
                "Failed to load HPC-center service catalog requests. Please try again."
            );
        }

        setServicesLoading(false);
        setRequestsLoading(false);
    }, [loadRequestRelationships]);

    const decideRequest = React.useCallback(
        async (
            request: ServiceCatalogRequest,
            decision: boolean
        ): Promise<void> => {
            if (request._id === null) {
                setActionError(
                    "This request has no identifier and cannot be processed."
                );
                return;
            }
            if (actionLoadingRequestOid !== null) {
                return;
            }

            setActionLoadingRequestOid(request._id);
            setActionError("");

            try {
                const result = await decideServiceCatalogRequestHpcCenter(
                    request._id,
                    { decision }
                );
                if (result === null) {
                    setActionError(
                        `Failed to ${
                            decision ? "approve" : "reject"
                        } the request. Please try again.`
                    );
                    return;
                }
                await loadData();
            } catch {
                setActionError(
                    `Failed to ${
                        decision ? "approve" : "reject"
                    } the request. Please try again.`
                );
            } finally {
                setActionLoadingRequestOid(null);
            }
        },
        [actionLoadingRequestOid, loadData]
    );

    return {
        services,
        requests,
        servicesLoading,
        requestsLoading,
        servicesError,
        requestsError,
        projectsByOid,
        personsByOid,
        actionLoadingRequestOid,
        actionError,
        requestToReject,
        setRequestToReject,
        loadData,
        decideRequest,
    };
}

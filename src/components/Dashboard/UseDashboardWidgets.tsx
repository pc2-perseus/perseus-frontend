import * as React from "react";

import type { DefaultWidgetPosition } from "./types/types";
import Widget from "./components/Widget";
import DigitalClock, {
    DigitalClockDESCRIPTION,
    DigitalClockID,
    DigitalClockNAME,
} from "./widgets/DigitalClock";
import AnalogClock, {
    AnalogClockDESCRIPTION,
    AnalogClockID,
    AnalogClockNAME,
} from "./widgets/AnalogClock";
import AssignedTasksWidget from "./widgets/AssignedTasksWidget";
import ServiceRequestsWidget from "./widgets/ServiceRequestsWidget";
import AccountRequestsWidget from "./widgets/AccountRequestsWidget";

/**
 * Builds the standard dashboard catalog. Callers must supply the already-known
 * service access flags so access-controlled widgets are not omitted.
 */
export function getDashboardWidgets({
    serviceCatalogAccess,
    accountRequestsAccess,
}: {
    serviceCatalogAccess: boolean;
    accountRequestsAccess: boolean;
}): React.ReactElement {
    return (
        <>
            <Widget
                id="assigned-tasks"
                name="Assigned tasks"
                description="View and manage your assigned tasks."
                category="Tasks"
            >
                <AssignedTasksWidget />
            </Widget>
            <Widget
                id={DigitalClockID}
                name={DigitalClockNAME}
                description={DigitalClockDESCRIPTION}
                category="Time"
            >
                <DigitalClock />
            </Widget>
            <Widget
                id={AnalogClockID}
                name={AnalogClockNAME}
                description={AnalogClockDESCRIPTION}
                category="Time"
            >
                <AnalogClock />
            </Widget>
            {serviceCatalogAccess ? (
                <Widget
                    id="service-requests"
                    name="Service Requests"
                    description="Review active service requests."
                    category="Service"
                    visible={serviceCatalogAccess}
                >
                    <ServiceRequestsWidget />
                </Widget>
            ) : null}
            {accountRequestsAccess ? (
                <Widget
                    id="account-requests"
                    name="Account Requests"
                    description="Review open account requests and approve or deny them."
                    category="Service"
                    visible={accountRequestsAccess}
                >
                    <AccountRequestsWidget />
                </Widget>
            ) : null}
        </>
    );
}

export const dashboardDefaultLayout: DefaultWidgetPosition[] = [];

import * as React from "react";

import DashboardCore, {
    type DashboardHandle,
    type DashboardProps,
} from "./Dashboard/Dashboard";
import type {
    DefaultWidgetPosition,
    WidgetConfig,
} from "./Dashboard/types/types";
import Widget from "./Dashboard/components/Widget";
import TableWidget from "./Dashboard/widgets/TableWidget";
import GaugeWidget from "./Dashboard/widgets/GuageWidget";
import RadialChartWidget from "./Dashboard/widgets/RadialChartWidget";
import AreaChartWidget from "./Dashboard/widgets/AreaChartWidget";
import BarChartWidget from "./Dashboard/widgets/BarChartWidget";
import LineChartWidget from "./Dashboard/widgets/LineChartWidget";
import ComposedChartWidget from "./Dashboard/widgets/ComposedChartWidget";
import PieChartWidget from "./Dashboard/widgets/PieChartWidget";
import RadarChartWidget from "./Dashboard/widgets/RadarChartWidget";
import type { NavigationItem } from "./DrawerNavigation";
import {
    getDashboardWidgets,
    dashboardDefaultLayout,
} from "./Dashboard/UseDashboardWidgets";

type ReusableDashboardProps = Omit<DashboardProps, "children"> & {
    children?: DashboardProps["children"];
    navigationItems: NavigationItem[];
};

const Dashboard = React.forwardRef<DashboardHandle, ReusableDashboardProps>(
    (
        {
            children,
            defaultLayout = dashboardDefaultLayout ?? null,
            storageKey = "perseus-dashboard-layout",
            showOptionsButton = true,
            mode,
            navigationItems,
            ...props
        },
        ref
    ) => {
        const serviceCatalogAccess = navigationItems.some(
            (item) => item.id === "ServiceCatalog"
        );
        const accountRequestsAccess = navigationItems.some(
            (item) => item.id === "AccountRequests"
        );

        const dashboardChildren =
            children ??
            getDashboardWidgets({
                serviceCatalogAccess,
                accountRequestsAccess,
            });

        return (
            <DashboardCore
                ref={ref}
                defaultLayout={defaultLayout}
                storageKey={storageKey}
                mode={mode}
                showOptionsButton={showOptionsButton}
                {...props}
            >
                {dashboardChildren}
            </DashboardCore>
        );
    }
);

Dashboard.displayName = "Dashboard";

export type {
    DashboardHandle,
    DashboardProps,
    DefaultWidgetPosition,
    WidgetConfig,
};
export {
    Widget,
    TableWidget,
    GaugeWidget,
    RadialChartWidget,
    AreaChartWidget,
    BarChartWidget,
    LineChartWidget,
    ComposedChartWidget,
    PieChartWidget,
    RadarChartWidget,
    getDashboardWidgets,
};
export default Dashboard;

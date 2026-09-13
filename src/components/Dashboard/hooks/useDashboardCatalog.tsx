import * as React from "react";

import { type WidgetContent } from "../components/Widget";

type UseDashboardCatalogResult = {
    contents: WidgetContent[];
    initialLoadDataSnacks: boolean;
};

export default function useDashboardCatalog(
    children: React.ReactNode
): UseDashboardCatalogResult {
    const [contents, setContents] = React.useState<WidgetContent[]>([]);
    const [initialLoadDataSnacks, setInitialLoadDataSnacks] =
        React.useState(false);

    React.useEffect(() => {
        const list: WidgetContent[] = [];

        const appendWidgets = (nodes: React.ReactNode): void => {
            React.Children.forEach(nodes, (node) => {
                if (!React.isValidElement(node)) return;

                if (node.type === React.Fragment) {
                    appendWidgets(node.props.children);
                    return;
                }

                const t: any = node.type as any;
                const adaptFn =
                    t?.__asDashboardWidget ||
                    t?.type?.__asDashboardWidget ||
                    t?.render?.__asDashboardWidget;

                if (typeof adaptFn === "function") {
                    const adapted = adaptFn(node.props);
                    if (adapted?.visible === false) return;
                    if (!adapted?.id || !adapted?.name || !adapted?.component)
                        return;
                    list.push({
                        id: adapted.id,
                        name: adapted.name,
                        description: adapted.description ?? "",
                        category: adapted.category ?? "General",
                        content: () => <>{adapted.component}</>,
                    } as WidgetContent);
                    return;
                }

                const props = node.props as any;
                if (props?.visible === false) return;

                const {
                    id,
                    name,
                    description = "",
                    component,
                    category,
                } = props;
                if (!id || !name) return;

                const childNode =
                    typeof component !== "undefined"
                        ? component
                        : (node as React.ReactElement<any>).props.children;

                if (childNode == null) return;

                list.push({
                    id,
                    name,
                    description,
                    category: category ?? "General",
                    content: () => <>{childNode}</>,
                } as WidgetContent);
            });
        };

        appendWidgets(children);
        setContents(list);
        setInitialLoadDataSnacks(true);
    }, [children]);

    return { contents, initialLoadDataSnacks };
}

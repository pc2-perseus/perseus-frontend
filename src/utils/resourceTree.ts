import Resource from "../interfaces/Resource.ts";
import Cluster from "../interfaces/Cluster.ts";
import resourceMatch from "./resourceMatch.ts";
import clusterMatch from "./clusterMatch.ts";

export interface ResourceTreeNode {
    resourceId: string;
    resource: Resource | undefined;
    children: ResourceTreeNode[];
}

function parentOf(
    resource: Resource | undefined,
    resources: Resource[]
): Resource | undefined {
    if (resource === undefined || resource.parent_oid === null) {
        return undefined;
    }
    return resources.find((r) => r._id === resource.parent_oid);
}

export function isDescendantOfAnyResource(
    resourceId: string,
    ancestorIds: string[],
    resources: Resource[]
): boolean {
    const ancestorIdSet: Set<string> = new Set(ancestorIds);
    const visited: Set<string> = new Set();
    let ancestor: Resource | undefined = parentOf(
        resources.find((resource) => resource.id === resourceId),
        resources
    );

    while (ancestor !== undefined) {
        if (ancestorIdSet.has(ancestor.id)) {
            return true;
        }

        const identity: string = ancestor._id ?? ancestor.id;
        if (visited.has(identity)) {
            return false;
        }
        visited.add(identity);
        ancestor = parentOf(ancestor, resources);
    }

    return false;
}

function compareRoots(
    n1: ResourceTreeNode,
    n2: ResourceTreeNode,
    resources: Resource[],
    clusters: Cluster[]
): number {
    const c1: Cluster | undefined = clusterMatch(
        { resource_id: n1.resourceId },
        resources,
        clusters
    );
    const c2: Cluster | undefined = clusterMatch(
        { resource_id: n2.resourceId },
        resources,
        clusters
    );
    if (c1 === undefined && c2 !== undefined) {
        return -1;
    } else if (c1 !== undefined && c2 === undefined) {
        return 1;
    }
    if (c1 !== undefined && c2 !== undefined) {
        const comp: number = c1.name.localeCompare(c2.name);
        if (comp !== 0) {
            return comp;
        }
    }
    return compareByName(n1, n2);
}

function compareByName(n1: ResourceTreeNode, n2: ResourceTreeNode): number {
    if (n1.resource === undefined && n2.resource !== undefined) {
        return -1;
    } else if (n1.resource !== undefined && n2.resource === undefined) {
        return 1;
    } else if (n1.resource !== undefined && n2.resource !== undefined) {
        return n1.resource.name.localeCompare(n2.resource.name);
    }
    return n1.resourceId.localeCompare(n2.resourceId);
}

function sortChildren(node: ResourceTreeNode): void {
    node.children.sort(compareByName);
    node.children.forEach(sortChildren);
}

/**
 * Builds a tree of the given resource ids, grouping children below their
 * parent. Parents of the given resources are always included, even if their
 * id is not part of the given ids. Roots are sorted by cluster name and
 * resource name, children by resource name.
 */
export function buildResourceTree(
    resourceIds: string[],
    resources: Resource[],
    clusters: Cluster[]
): ResourceTreeNode[] {
    const nodes: Map<string, ResourceTreeNode> = new Map();
    const roots: ResourceTreeNode[] = [];

    function addNode(resourceId: string): ResourceTreeNode {
        const existing: ResourceTreeNode | undefined = nodes.get(resourceId);
        if (existing !== undefined) {
            return existing;
        }

        const resource: Resource | undefined = resourceMatch(
            { resource_id: resourceId },
            resources
        );
        const node: ResourceTreeNode = {
            resourceId: resourceId,
            resource: resource,
            children: [],
        };
        nodes.set(resourceId, node);

        // walk up to detect cyclic parent chains, which are treated as roots
        const chain: Set<string> = new Set([resourceId]);
        let ancestor: Resource | undefined = parentOf(resource, resources);
        while (ancestor !== undefined && !chain.has(ancestor.id)) {
            chain.add(ancestor.id);
            ancestor = parentOf(ancestor, resources);
        }

        // ancestor is only defined here if the walk ran into a cycle
        const parent: Resource | undefined = parentOf(resource, resources);
        if (parent === undefined || ancestor !== undefined) {
            roots.push(node);
        } else {
            addNode(parent.id).children.push(node);
        }
        return node;
    }

    resourceIds.forEach(addNode);

    roots.sort((n1, n2) => compareRoots(n1, n2, resources, clusters));
    roots.forEach(sortChildren);

    return roots;
}

/**
 * Returns the id of the given node and the ids of all its descendants.
 */
export function descendantIds(node: ResourceTreeNode): string[] {
    return [node.resourceId, ...node.children.flatMap(descendantIds)];
}

/**
 * Flattens the tree depth-first, so every node is directly followed by its
 * children. The depth can be used to indent the children.
 */
export function flattenResourceTreeNodes(
    nodes: ResourceTreeNode[],
    depth: number = 0
): { node: ResourceTreeNode; depth: number }[] {
    return nodes.flatMap((node) => [
        { node, depth },
        ...flattenResourceTreeNodes(node.children, depth + 1),
    ]);
}

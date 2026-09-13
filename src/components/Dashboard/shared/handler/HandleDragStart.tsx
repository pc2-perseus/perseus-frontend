import type React from "react";
import type { WidgetConfig } from "../../components/Widget";

export type DragStartDeps = {
    setDragConfig: (c: WidgetConfig | null) => void;
    configState: WidgetConfig[];
    getConfigIndex: (id: string | null) => number;
};

// Prepare drag preview, set the dragged widget in state, and
// make the original element nearly transparent (not fully hidden to keep the drag alive).
export default function handleDragStart(
    event: React.DragEvent<HTMLDivElement>,
    { setDragConfig, configState, getConfigIndex }: DragStartDeps
): void {
    // Resolve which widget is being dragged
    const id = event.currentTarget.getAttribute("data-id");
    const idx = getConfigIndex(id);
    if (idx >= 0) {
        setDragConfig(configState[idx]);
    } else {
        // Fallback: nothing to drag
        setDragConfig(null);
    }

    // Clone node to use as the drag image
    const node = event.currentTarget;
    const copyNode = node.cloneNode(true) as HTMLElement;
    copyNode.classList.add("drag-element");
    copyNode.style.position = "absolute";
    copyNode.style.height = "auto";
    copyNode.style.top = "-2000px";

    // Hide any badge bubble in the preview
    const badge = copyNode.querySelector(
        ".MuiBadge-badge"
    ) as HTMLElement | null;
    if (badge) badge.style.display = "none";

    document.body.append(copyNode);

    // Some browsers can have null dataTransfer on dragstart
    if (event.dataTransfer) {
        event.dataTransfer.setDragImage(copyNode, 0, 0);
    }

    // Make original element *nearly* invisible (fully hiding cancels dragging)
    event.currentTarget.style.opacity = "0.0005";
}

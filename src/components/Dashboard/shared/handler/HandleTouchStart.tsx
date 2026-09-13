import type React from "react";
import type { WidgetConfig, WidgetContent } from "../../components/Widget";

export type TouchStartDeps = {
    edit: boolean;
    dragConfig: WidgetConfig | null;
    setDragConfig: (c: WidgetConfig | null) => void;

    configState: WidgetConfig[];
    getConfigIndex: (id: string | null) => number;

    contents: WidgetContent[];

    isSmallScreen: () => boolean;
};

// Begins a touch-based drag:
// Taps visible badge bubbles
// Sets the dragged widget in state
// Creates a lightweight floating preview ("touch-item")
// Hides the original element (opacity 0)
export default function handleTouchStart(
    event: React.TouchEvent<HTMLDivElement>,
    {
        edit,
        dragConfig,
        setDragConfig,
        configState,
        getConfigIndex,
        contents,
        isSmallScreen,
    }: TouchStartDeps
): void {
    if (event.touches.length === 0) return;

    const positionX = event.touches[0].clientX;
    const positionY = event.touches[0].clientY;

    // If the finger is on a visible MUI Badge bubble, trigger its click and bail.
    const hoveredItems = document.elementsFromPoint(positionX, positionY);
    let isBadge = false;
    for (const hoveredItem of hoveredItems) {
        const elem = hoveredItem as HTMLElement;
        if (
            !isBadge &&
            hoveredItem &&
            elem.classList.contains("MuiBadge-badge") &&
            elem.style.display !== "none"
        ) {
            isBadge = true;
            hoveredItem.dispatchEvent(new Event("click", { bubbles: true }));
        }
    }

    if (edit && dragConfig === null && !isBadge && !isSmallScreen()) {
        // Mark which widget is being dragged
        const id = event.currentTarget.getAttribute("data-id");
        const idx = getConfigIndex(id);
        if (idx >= 0) {
            setDragConfig(configState[idx]);
        } else {
            setDragConfig(null);
        }

        // Build a lightweight floating preview of the card
        const node = event.currentTarget;
        const copyNode = node.cloneNode(true) as HTMLElement;
        copyNode.id = "touch-item";
        copyNode.style.position = "absolute";
        copyNode.style.height = "auto";
        copyNode.style.top = `${event.touches[0].clientY}px`;
        copyNode.style.left = `${event.touches[0].clientX}px`;
        copyNode.style.overflowX = "hidden";
        copyNode.style.boxShadow =
            "0px 3px 1px -2px rgba(0,0,0,0.2), 0px 2px 2px 0px rgba(0,0,0,0.14), 0px 1px 5px 0px rgba(0,0,0,0.12)";
        // Hide badge bubble in preview
        const badge = copyNode.querySelector(
            ".MuiBadge-badge"
        ) as HTMLElement | null;
        if (badge) badge.style.display = "none";

        // Strip content to just the header (if present). Otherwise inject a simple name header.
        const innerItem = copyNode
            .getElementsByClassName("data-snack")
            .item(0) as HTMLElement | null;
        if (innerItem) {
            const headerItem = innerItem
                .getElementsByClassName("data-snack-header")
                .item(0);
            if (headerItem) {
                innerItem
                    .querySelectorAll(
                        ":not(.data-snack-header, .data-snack-meta-header)"
                    )
                    .forEach((el) => el.remove());
            } else {
                const itemName =
                    contents.find((el) => el.id === id)?.name ?? "Item";
                innerItem.innerHTML = `<h5>${escapeHtml(itemName)}</h5>`;
            }
        }

        // Append to drag area if present, else body
        const dragArea = document.getElementById("dragArea");
        (dragArea ?? document.body).append(copyNode);

        // Make original element invisible (not display:none; that would cancel the drag)
        event.currentTarget.style.opacity = "0";
    }
}

function escapeHtml(s: string): string {
    return s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

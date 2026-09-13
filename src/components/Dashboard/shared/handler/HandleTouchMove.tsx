import type React from "react";

export type TouchMoveDeps = {
    edit: boolean;
    drawerWidth: number;
    setTouchPreviewPosition: (y: number) => void;
    updateTouchDropElement: (el: HTMLElement | null) => void;
};

// Moves the "touch-item" preview with the finger, auto-scrolls near edges,
// and highlights drop targets (elements with class "drop-indicator").

export default function handleTouchMove(
    event: React.TouchEvent<HTMLDivElement>,
    {
        edit,
        drawerWidth,
        setTouchPreviewPosition,
        updateTouchDropElement,
    }: TouchMoveDeps
): void {
    if (!edit) return;
    if (event.touches.length === 0) return;

    const preview = document.getElementById("touch-item") as HTMLElement | null;
    if (!preview) return;

    const positionX = event.touches[0].clientX;
    const positionY = event.touches[0].clientY;

    // Boundaries relative to viewport
    const distanceRight = window.innerWidth - positionX - preview.clientWidth;
    const distanceLeft = positionX - drawerWidth;
    const distanceTop = positionY - 64; // header height?
    const distanceBottom =
        window.innerHeight - positionY - preview.clientHeight;

    // Move preview if fully visible; otherwise nudge scroll vertically
    if (
        distanceRight >= 0 &&
        distanceLeft >= 0 &&
        distanceTop >= 0 &&
        distanceBottom >= 0
    ) {
        preview.style.top = `${positionY + window.scrollY}px`;
        preview.style.left = `${positionX}px`;
    } else if (distanceBottom < 0) {
        window.scrollBy(0, 20);
    } else if (distanceTop < 0) {
        window.scrollBy(0, -20);
    }

    // Update last known Y for other effects (e.g., on scrollend)
    setTouchPreviewPosition(positionY + window.scrollY);

    // Hover detection for drop targets
    const hoveredItems = document.elementsFromPoint(positionX, positionY);
    let found = false;
    for (const el of hoveredItems) {
        if ((el as HTMLElement).classList?.contains("drop-indicator")) {
            found = true;
            updateTouchDropElement(el as HTMLElement);
            break;
        }
    }
    if (!found) updateTouchDropElement(null);
}

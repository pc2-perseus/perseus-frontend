import type React from "react";

export type DragEndDeps = {
    setDragConfig: (v: null) => void;
};

// Cleans up after a drag ends: removes any drag previews, makes the original
export default function handleDragEnd(
    event: React.DragEvent<HTMLDivElement>,
    { setDragConfig }: DragEndDeps
): void {
    // Some browsers (Safari) can have null dataTransfer on dragend
    if (event.dataTransfer) {
        event.dataTransfer.dropEffect = "none";
    }

    // Remove dragged element from state
    setDragConfig(null);

    // Remove any out-of-DOM drag previews we created
    const clones = document.getElementsByClassName("drag-element");
    // Snapshot the live HTMLCollection before removing
    Array.from(clones).forEach((el) => el.remove());

    // Make original element visible again
    event.currentTarget.style.opacity = "1";
}

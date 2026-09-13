import type React from "react";
import type { WidgetConfig } from "../../components/Widget";
import { PositionType } from "../../types/types";

export type TouchEndDeps = {
    edit: boolean;
    touchDropElement: HTMLElement | null;
    updateTouchDropElement: (el: HTMLElement | null) => void;
    reconfigurePosition: (
        type: PositionType,
        end: boolean,
        refConfig: WidgetConfig,
        movingConfig?: WidgetConfig | null
    ) => void;
    setDragConfig: (c: WidgetConfig | null) => void;
};

// Finalizes a touch-drag:
// Removes the floating preview ("touch-item")
// If dropped on a valid indicator, calls reconfigurePosition
// Clears highlight and restores the original element's opacity
// Resets drag state
export default function handleTouchEnd(
    event: React.TouchEvent<HTMLDivElement>,
    {
        edit,
        touchDropElement,
        updateTouchDropElement,
        reconfigurePosition,
        setDragConfig,
    }: TouchEndDeps
): void {
    if (!edit) return;

    const preview = document.getElementById("touch-item");
    const currentId = event.currentTarget.getAttribute("data-id");
    const previewId = preview?.getAttribute("data-id");

    // Only handle the preview that corresponds to this element
    if (preview && currentId && previewId === currentId) {
        // Remove preview
        preview.remove();

        // If we ended over a drop indicator, perform the reposition
        if (touchDropElement) {
            const typeStr = touchDropElement.getAttribute("data-type");
            const endStr = touchDropElement.getAttribute("data-end");
            const configStr = touchDropElement.getAttribute("data-config");

            if (typeStr && endStr && configStr) {
                try {
                    const refConfig = JSON.parse(configStr) as WidgetConfig;
                    reconfigurePosition(
                        typeStr as PositionType,
                        endStr === "true",
                        refConfig
                    );
                } catch {
                    // Malformed config payload; ignore drop
                }
            }

            // Clear highlight
            updateTouchDropElement(null);
        }

        // Restore original element
        event.currentTarget.style.opacity = "1";

        // Reset drag state
        setDragConfig(null);
    }
}

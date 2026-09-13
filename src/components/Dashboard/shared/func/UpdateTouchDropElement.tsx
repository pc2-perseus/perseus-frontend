import { PositionType } from "../../types/types";

export type UpdateTouchDeps = {
    // Previously highlighted drop target (if any) */
    touchDropElement: HTMLElement | null;
    // Setter to store the current highlighted drop target */
    setTouchDropElement: (el: HTMLElement | null) => void;
};

/**
 * Highlights the current drop indicator and removes highlight from the previous one.
 * Supports two indicator types:
 *  - .drop-indicator-line: uses z-index/opacity
 *  - .drop-indicator-button: uses background color
 */
export default function updateTouchDropElement(
    element: HTMLElement | null,
    { touchDropElement, setTouchDropElement }: UpdateTouchDeps
): void {
    // Reset previous highlight
    if (touchDropElement && touchDropElement !== element) {
        // If it's a line indicator, lower z-index and hide
        if (touchDropElement.classList.contains("drop-indicator-line")) {
            const type = touchDropElement.getAttribute("data-type");
            // NEW_ROW lines sit slightly below NEW_COLUMN lines.
            if (type === String(PositionType.NEW_ROW)) {
                touchDropElement.style.zIndex = "5";
            } else {
                touchDropElement.style.zIndex = "6";
            }
            touchDropElement.style.opacity = "0";
        }

        // If it's a button indicator, remove highlight background
        if (touchDropElement.classList.contains("drop-indicator-button")) {
            touchDropElement.style.background = "none";
        }
    }

    // Apply highlight to the new element
    if (element) {
        if (element.classList.contains("drop-indicator-line")) {
            element.style.zIndex = "21";
            element.style.opacity = "1";
        }
        if (element.classList.contains("drop-indicator-button")) {
            element.style.background = "#bbdefb";
        }
    }

    // Store current highlighted element
    setTouchDropElement(element);
}

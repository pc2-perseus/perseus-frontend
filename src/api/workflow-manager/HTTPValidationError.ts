export interface ValidationError {
    loc: (string | number)[];
    msg: string;
}

export interface HTTPValidationError {
    detail: ValidationError[];
}

function formatDetailItem(error: unknown): string {
    if (typeof error === "string") {
        return error;
    }

    if (
        typeof error === "object" &&
        error !== null &&
        "msg" in error &&
        typeof (error as { msg: unknown }).msg === "string"
    ) {
        const loc = (error as { loc?: unknown }).loc;
        const locPrefix =
            Array.isArray(loc) && loc.length > 0 ? loc.join(".") + ": " : "";
        return locPrefix + (error as { msg: string }).msg;
    }

    return JSON.stringify(error);
}

/**
 * Formats a backend error response into a single human-readable string,
 * falling back to a generic message if the response doesn't parse as
 * expected. The backend's error `detail` isn't consistently shaped: FastAPI's
 * own request-validation errors use a `{ loc, msg, type }` object per item,
 * but the backend's own business-logic validation (e.g. workflow trigger
 * verification) returns plain strings instead - this handles both.
 */
export function formatValidationError(
    value: unknown,
    fallback: string
): string {
    if (typeof value !== "object" || value === null || !("detail" in value)) {
        return fallback;
    }

    const detail = (value as { detail: unknown }).detail;

    if (Array.isArray(detail)) {
        return detail.map(formatDetailItem).join("; ");
    }

    if (typeof detail === "string") {
        return detail;
    }

    return fallback;
}

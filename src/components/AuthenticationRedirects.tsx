import React from "react";
import { useNavigate } from "react-router-dom";

import CONFIG from "../config.ts";
import getSafeReturnTarget from "../utils/getSafeReturnTarget.ts";

export function RedirectToLogin({
    isAuthenticated,
}: {
    isAuthenticated: boolean;
}): null {
    const navigate = useNavigate();
    const wasAuthenticated = React.useRef<boolean>(false);

    React.useEffect(() => {
        if (wasAuthenticated.current && !isAuthenticated) {
            navigate("/", { replace: true });
        }
        wasAuthenticated.current = isAuthenticated;
    }, [isAuthenticated, navigate]);

    return null;
}

export function ReturnToTarget({
    isAuthenticated,
}: {
    isAuthenticated: boolean;
}): null {
    const navigate = useNavigate();
    const returnTarget = React.useRef<string | null>(
        new URLSearchParams(window.location.search).get("next")
    );
    const hasHandledReturnTarget = React.useRef<boolean>(false);

    React.useEffect(() => {
        if (!isAuthenticated || hasHandledReturnTarget.current) {
            return;
        }
        hasHandledReturnTarget.current = true;

        const target = returnTarget.current;
        if (target === null) {
            return;
        }

        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.delete("next");
        window.history.replaceState(
            window.history.state,
            "",
            `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
        );

        const safeTarget = getSafeReturnTarget(
            target,
            CONFIG.CORE_URL,
            import.meta.env.BASE_URL,
            window.location.origin
        );
        if (safeTarget?.isCoreTarget) {
            window.location.assign(safeTarget.url.href);
        } else if (safeTarget !== null) {
            const frontendBasePath = new URL(
                import.meta.env.BASE_URL,
                window.location.origin
            ).pathname.replace(/\/+$/, "");
            const routePath =
                safeTarget.url.pathname.slice(frontendBasePath.length) || "/";
            navigate(
                `${routePath}${safeTarget.url.search}${safeTarget.url.hash}`,
                { replace: true }
            );
        }
    }, [isAuthenticated, navigate]);

    return null;
}

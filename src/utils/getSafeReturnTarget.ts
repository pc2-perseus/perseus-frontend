export type SafeReturnTarget = {
    url: URL;
    isCoreTarget: boolean;
};

function isWithinPath(pathname: string, basePath: string): boolean {
    const decodedPath = decodeURIComponent(pathname);
    const normalizedBasePath = getNormalizedPathname(basePath);
    if (decodedPath.includes("\\") || normalizedBasePath === null) {
        return false;
    }
    const canonicalPath = new URL(decodedPath, "https://return-target.invalid")
        .pathname;
    return (
        normalizedBasePath === "/" ||
        canonicalPath === normalizedBasePath ||
        canonicalPath.startsWith(`${normalizedBasePath}/`)
    );
}

function getNormalizedPathname(pathname: string): string | null {
    const decodedPathname = decodeURIComponent(pathname);
    if (decodedPathname.includes("\\")) {
        return null;
    }
    const canonicalPathname = new URL(
        decodedPathname,
        "https://return-target.invalid"
    ).pathname;
    return canonicalPathname === "/"
        ? "/"
        : canonicalPathname.replace(/\/+$/, "");
}

export default function getSafeReturnTarget(
    target: string,
    coreUrl: string,
    frontendBaseUrl: string,
    frontendOrigin: string
): SafeReturnTarget | null {
    const hasControlCharacters = Array.from(target).some((character) => {
        const code = character.charCodeAt(0);
        return code <= 0x1f || code === 0x7f;
    });
    if (
        target.length === 0 ||
        target !== target.trim() ||
        target.includes("\\") ||
        /%(?![0-9a-f]{2})/i.test(target) ||
        hasControlCharacters ||
        target.startsWith("//")
    ) {
        return null;
    }

    try {
        const frontendBase = new URL(frontendBaseUrl, frontendOrigin);
        const coreBase = new URL(coreUrl, frontendOrigin);
        const frontendUrl = new URL(target, frontendBase);
        const coreFileBasePath = `${coreBase.pathname.replace(/\/+$/, "")}/file`;
        const isRelativeCoreFileTarget =
            target.startsWith("/") &&
            isWithinPath(frontendUrl.pathname, coreFileBasePath);
        const url = isRelativeCoreFileTarget
            ? new URL(target, coreBase)
            : frontendUrl;
        const isFrontendTarget =
            url.origin === frontendBase.origin &&
            isWithinPath(url.pathname, frontendBase.pathname);
        const isCoreTarget =
            url.origin === coreBase.origin &&
            isWithinPath(url.pathname, coreBase.pathname);
        const isAbsoluteHttpTarget = /^https?:\/\//i.test(target);
        const corePathIsMoreSpecific =
            isCoreTarget &&
            isFrontendTarget &&
            (getNormalizedPathname(coreBase.pathname)?.length ?? 0) >
                (getNormalizedPathname(frontendBase.pathname)?.length ?? 0);

        if (url.username !== "" || url.password !== "") {
            return null;
        }
        if (
            isCoreTarget &&
            (!isFrontendTarget ||
                isAbsoluteHttpTarget ||
                corePathIsMoreSpecific)
        ) {
            return { url, isCoreTarget: true };
        }
        if (isFrontendTarget) {
            return { url, isCoreTarget: false };
        }
    } catch {
        return null;
    }

    return null;
}

import useMediaQuery from "@mui/material/useMediaQuery";
import {
    createTheme,
    type Theme,
    type ThemeOptions,
    useTheme,
} from "@mui/material/styles";
import * as React from "react";

type DashboardMode = "system" | "light" | "dark";

type UseDashboardThemeArgs = {
    mode?: DashboardMode;
    theme?: Theme | ((mode: "light" | "dark") => Theme);
    themeOptions?: ThemeOptions;
};

export default function useDashboardTheme({
    mode,
    theme,
    themeOptions,
}: UseDashboardThemeArgs): Theme {
    const parentTheme = useTheme();
    const prefersDark = useMediaQuery("(prefers-color-scheme: dark)", {
        noSsr: true,
    });

    const resolvedMode: "light" | "dark" =
        typeof mode === "undefined"
            ? parentTheme.palette.mode === "dark"
                ? "dark"
                : "light"
            : mode === "system"
              ? prefersDark
                  ? "dark"
                  : "light"
              : mode === "dark"
                ? "dark"
                : "light";

    return React.useMemo(() => {
        if (typeof theme === "function") {
            return theme(resolvedMode);
        }

        if (theme) {
            return createTheme(theme, {
                palette: {
                    ...theme.palette,
                    mode: resolvedMode,
                },
            });
        }

        if (themeOptions) {
            return createTheme(parentTheme, {
                ...themeOptions,
                palette: {
                    ...parentTheme.palette,
                    ...(themeOptions.palette ?? {}),
                    mode: resolvedMode,
                },
            });
        }

        if (parentTheme.palette.mode === resolvedMode) {
            return parentTheme;
        }

        return createTheme(parentTheme, {
            palette: {
                ...parentTheme.palette,
                mode: resolvedMode,
            },
        });
    }, [resolvedMode, themeOptions, theme, parentTheme]);
}

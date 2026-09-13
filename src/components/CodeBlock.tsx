import React from "react";
import { useTheme } from "@mui/material/styles";
import { Box } from "@mui/material";
import hljs from "highlight.js";
import "highlight.js/styles/github.css";

export function CodeBlock({
    code,
    language,
}: {
    code: string;
    language: string;
}): React.ReactElement {
    const theme = useTheme();

    const codeRef = React.useRef<HTMLElement>(null);

    React.useEffect(() => {
        if (codeRef.current) {
            hljs.highlightElement(codeRef.current);
        }
    }, [code, language]);

    return (
        <Box
            component="pre"
            sx={{
                backgroundColor: "transparent",
                color: theme.palette.text.primary,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                overflowX: "auto",
                margin: 0,
            }}
            ref={codeRef}
            className={`language-${language}`}
        >
            {code}
        </Box>
    );
}

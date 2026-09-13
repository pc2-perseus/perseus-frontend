// React imports
import React from "react";

// MUI imports
import { Box, IconButton, InputAdornment, TextField } from "@mui/material";
import { grey } from "@mui/material/colors";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";

export default function ExpandableText({
    content,
    isHtml = false,
}: {
    content: string | null | undefined;
    isHtml?: boolean;
}): React.ReactElement {
    const [showAll, setShowAll] = React.useState<boolean>(false);
    const [hasOverflow, setHasOverflow] = React.useState<boolean>(false);
    const htmlContentRef = React.useRef<HTMLDivElement | null>(null);
    const textContentRef = React.useRef<
        HTMLInputElement | HTMLTextAreaElement | null
    >(null);

    React.useEffect(() => {
        const element = isHtml
            ? htmlContentRef.current
            : textContentRef.current;
        if (element === null) {
            setHasOverflow(false);
            return;
        }

        const checkOverflow = (): void => {
            const computedStyle = window.getComputedStyle(element);
            const lineHeight = Number.parseFloat(computedStyle.lineHeight);

            if (Number.isNaN(lineHeight) || lineHeight <= 0) {
                setHasOverflow(element.scrollHeight > element.clientHeight + 1);
                return;
            }

            setHasOverflow(element.scrollHeight > lineHeight + 1);
        };

        checkOverflow();

        const resizeObserver = new ResizeObserver(() => {
            checkOverflow();
        });

        resizeObserver.observe(element);
        window.addEventListener("resize", checkOverflow);

        return () => {
            resizeObserver.disconnect();
            window.removeEventListener("resize", checkOverflow);
        };
    }, [content, isHtml]);

    React.useEffect(() => {
        if (hasOverflow === false && showAll === true) {
            setShowAll(false);
        }
    }, [hasOverflow, showAll]);

    if (isHtml === true) {
        return (
            <Box
                sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    fontSize: "0.875rem",
                    width: "100%",
                    padding: 0,
                }}
            >
                <Box
                    ref={htmlContentRef}
                    sx={{
                        flex: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        display: showAll ? "block" : "-webkit-box",
                        WebkitLineClamp: showAll ? "none" : 1,
                        WebkitBoxOrient: "vertical",
                        a: {
                            color: "inherit",
                            textDecoration: "underline",
                        },
                        "a:hover": {
                            color: grey.A700,
                        },
                    }}
                    dangerouslySetInnerHTML={{ __html: content || "" }}
                />
                {hasOverflow ? (
                    <IconButton
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            setShowAll((prev) => !prev);
                        }}
                        sx={{
                            backgroundColor: "transparent",
                            my: -1,
                            alignSelf: "center",
                        }}
                    >
                        <MoreHorizIcon />
                    </IconButton>
                ) : null}
            </Box>
        );
    }

    return (
        <TextField
            variant="standard"
            sx={{
                border: "none",
                padding: 0,
                "&::after": {
                    display: "none",
                },
                textarea: {
                    overflow: "hidden",
                },
            }}
            slotProps={{
                htmlInput: {
                    style: {
                        scrollbarWidth: "none",
                    },
                },
                input: {
                    inputRef: textContentRef,
                    readOnly: true,
                    disableUnderline: true,
                    style: {
                        fontSize: "0.875rem",
                        padding: 0,
                    },
                    endAdornment: hasOverflow ? (
                        <InputAdornment position="end">
                            <IconButton
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    setShowAll((prev) => !prev);
                                }}
                                sx={{ backgroundColor: "transparent" }}
                            >
                                <MoreHorizIcon />
                            </IconButton>
                        </InputAdornment>
                    ) : undefined,
                },
            }}
            size="small"
            value={content || ""}
            multiline
            rows={showAll ? undefined : 1}
            fullWidth
        />
    );
}

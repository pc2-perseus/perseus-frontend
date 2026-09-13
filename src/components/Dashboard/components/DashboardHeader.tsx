import * as React from "react";
import { Box, Button, Menu, MenuItem, Stack, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DoneIcon from "@mui/icons-material/Done";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

type DashboardHeaderProps = {
    title?: string;
    edit: boolean;
    showOptionsButton: boolean;
    optionsButtonLabel: string;
    optionsMenuOpen: boolean;
    optionsAnchorEl: HTMLElement | null;
    onOpenOptions: (event: React.MouseEvent<HTMLButtonElement>) => void;
    onCloseOptions: () => void;
    onStartEdit: () => void;
    onReset: () => void;
    onFinishEdit: () => void;
};

export default function DashboardHeader({
    title = "Dashboard",
    edit,
    showOptionsButton,
    optionsButtonLabel,
    optionsMenuOpen,
    optionsAnchorEl,
    onOpenOptions,
    onCloseOptions,
    onStartEdit,
    onReset,
    onFinishEdit,
}: DashboardHeaderProps): React.ReactElement {
    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
            }}
        >
            <Typography variant="h4" component="h1" sx={{ my: 3 }}>
                {title}
            </Typography>
            {showOptionsButton ? (
                <Stack
                    direction="row"
                    justifyContent="flex-end"
                    sx={{ my: 2, position: "relative" }}
                >
                    {!edit ? (
                        <>
                            <Button
                                variant="contained"
                                disableElevation
                                onClick={onOpenOptions}
                                endIcon={<KeyboardArrowDownIcon />}
                            >
                                {optionsButtonLabel}
                            </Button>
                            <Menu
                                open={optionsMenuOpen}
                                anchorEl={optionsAnchorEl}
                                onClose={onCloseOptions}
                                anchorOrigin={{
                                    vertical: "bottom",
                                    horizontal: "right",
                                }}
                                transformOrigin={{
                                    vertical: "top",
                                    horizontal: "right",
                                }}
                            >
                                <MenuItem
                                    onClick={() => {
                                        onStartEdit();
                                        onCloseOptions();
                                    }}
                                >
                                    <EditIcon
                                        sx={{ mr: 1, fontSize: "1.1em" }}
                                    />
                                    Edit dashboard
                                </MenuItem>
                                <MenuItem
                                    onClick={() => {
                                        onReset();
                                        onCloseOptions();
                                    }}
                                >
                                    <RestartAltIcon
                                        sx={{ mr: 1, fontSize: "1.1em" }}
                                    />
                                    Reset to default
                                </MenuItem>
                            </Menu>
                        </>
                    ) : (
                        <Button
                            variant="contained"
                            startIcon={<DoneIcon />}
                            onClick={onFinishEdit}
                            sx={{
                                position: { xs: "fixed", md: "fixed" },
                                right: 24,
                                zIndex: 1300,
                            }}
                        >
                            Finish
                        </Button>
                    )}
                </Stack>
            ) : null}
        </Box>
    );
}

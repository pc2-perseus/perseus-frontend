import React from "react";
import { Box, Typography } from "@mui/material";
import AccountRequestsPanel from "../../services/account-requests/AccountRequestsPanel.tsx";

export default function AccountRequestsWidget(): React.ReactElement {
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                minWidth: 0,
            }}
        >
            <Typography variant="h6">Account Requests</Typography>
            <AccountRequestsPanel />
        </Box>
    );
}

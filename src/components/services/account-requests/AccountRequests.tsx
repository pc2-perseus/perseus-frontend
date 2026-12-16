import React from "react";
import { Box, Card, CardContent, Stack, Typography } from "@mui/material";
import AccountRequestsPanel from "./AccountRequestsPanel.tsx";

export default function AccountRequests(): React.ReactElement {
    return (
        <Stack spacing={3}>
            <Box>
                <Typography variant="h4">Account Requests</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Review open account requests and record approval or denial.
                </Typography>
            </Box>
            <Card variant="outlined">
                <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                    <AccountRequestsPanel />
                </CardContent>
            </Card>
        </Stack>
    );
}

import React from "react";
import Typography from "@mui/material/Typography";

import AssignedTaskList from "../../tasks/AssignedTaskList.tsx";

export default function AssignedTasksWidget(): React.ReactElement {
    return (
        <>
            <Typography
                variant="h5"
                sx={{ mb: 3 }}
                className="data-snack-header"
            >
                Assigned tasks
            </Typography>
            <AssignedTaskList scrollAfter={5} />
        </>
    );
}

import React from "react";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Project from "../../../../interfaces/Project.ts";

export default function ProjectSourceAccordion({
    project,
}: {
    project: Project;
}): React.ReactElement {
    return (
        <Accordion slotProps={{ transition: { timeout: 100 } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">View source</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <pre style={{ maxWidth: "100%", overflowX: "scroll" }}>
                    {JSON.stringify(project, null, 2)}
                </pre>
            </AccordionDetails>
        </Accordion>
    );
}

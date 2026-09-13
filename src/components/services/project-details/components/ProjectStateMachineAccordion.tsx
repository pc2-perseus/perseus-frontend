import React from "react";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Mermaid from "../../../Mermaid.tsx";

export default function ProjectStateMachineAccordion({
    graph,
}: {
    graph: string;
}): React.ReactElement {
    return (
        <Accordion slotProps={{ transition: { timeout: 100 } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">View state machine</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Box sx={{ textAlign: "center" }}>
                    <Mermaid chart={graph} />
                </Box>
            </AccordionDetails>
        </Accordion>
    );
}

import React from "react";
import _ from "lodash";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import FileTypeIcon from "../../../FileTypeIcon.tsx";
import CONFIG from "../../../../config.ts";
import FileUploadButton from "../../../../utils/FileUploadButton.tsx";

interface ProjectFilesAccordionProps {
    files: { [key: string]: string };
    fileTags: { [key: string]: string[] };
    onUploadFile: (file: File, tags: string[]) => void;
}

export default function ProjectFilesAccordion({
    files,
    fileTags,
    onUploadFile,
}: ProjectFilesAccordionProps): React.ReactElement {
    return (
        <Accordion slotProps={{ transition: { timeout: 100 } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">View files</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <List>
                    {_.keys(files).map((name: string) => (
                        <ListItem disablePadding key={files[name]}>
                            <a
                                href={`${CONFIG.CORE_URL}/file/${files[name]}/${name}`}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                    color: "inherit",
                                    textDecoration: "none",
                                    width: "100%",
                                }}
                            >
                                <ListItemButton>
                                    <ListItemIcon>
                                        <FileTypeIcon
                                            filename={name}
                                            size="2.5em"
                                        />
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={name}
                                        secondary={(fileTags[name] ?? []).join(
                                            ", "
                                        )}
                                    />
                                </ListItemButton>
                            </a>
                        </ListItem>
                    ))}
                </List>
                <FileUploadButton
                    sx={{
                        mt: 3,
                        mb: 2,
                        ml: { xs: 0, sm: "auto" },
                        display: "flex",
                    }}
                    onUploadFile={onUploadFile}
                />
            </AccordionDetails>
        </Accordion>
    );
}

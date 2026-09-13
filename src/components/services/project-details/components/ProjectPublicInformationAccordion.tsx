import React from "react";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LinkIcon from "@mui/icons-material/Link";

import PublicInformation from "../../../../interfaces/PublicInformation";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Card,
    CardContent,
    Link,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Typography,
} from "@mui/material";
import FileUploadButton from "../../../../utils/FileUploadButton";

interface ProjectPublicInformationAccordionProps {
    publicInformation: PublicInformation | null | undefined;
    fileTags: { [key: string]: string[] };
    onUploadFile: (file: File, tags: string[]) => void;
}

export function PublicInformationCard({
    publicInformation,
}: {
    publicInformation: PublicInformation | null | undefined;
}): React.ReactElement {
    if (publicInformation == null) {
        return (
            <Card variant="outlined">
                <CardContent>
                    <Typography
                        variant="body1"
                        sx={{ fontStyle: "italic", color: "text.secondary" }}
                    >
                        No public information available.
                    </Typography>
                </CardContent>
            </Card>
        );
    }

    const isApproved = publicInformation.approval;

    const title = isApproved
        ? publicInformation.title || "No title provided"
        : "This project is not intended for public display";

    const description = isApproved
        ? publicInformation.description || "No description provided"
        : publicInformation.rejection_reason
          ? `Rejection reason: ${publicInformation.rejection_reason}`
          : "No reason provided for rejection";

    return (
        <Card variant="outlined">
            <CardContent>
                <Typography variant="h6" component="div">
                    {title}
                </Typography>

                <Typography sx={{ mt: 2 }} color="text.secondary">
                    {description}
                </Typography>

                {isApproved && publicInformation.links.length > 0 ? (
                    <List dense sx={{ mt: 1 }}>
                        {publicInformation.links.map(
                            (url: string, index: number) => (
                                <ListItem key={index}>
                                    <ListItemIcon>
                                        <LinkIcon />
                                    </ListItemIcon>

                                    <ListItemText>
                                        <Link
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            underline="hover"
                                        >
                                            {url}
                                        </Link>
                                    </ListItemText>
                                </ListItem>
                            )
                        )}
                    </List>
                ) : null}
            </CardContent>
        </Card>
    );
}

export default function ProjectPublicInformationAccordion({
    publicInformation,
    fileTags,
    onUploadFile,
}: ProjectPublicInformationAccordionProps): React.ReactElement {
    const uploadedPublicFileNames =
        publicInformation == null
            ? []
            : Object.keys(fileTags).filter((filename: string) =>
                  (fileTags[filename] ?? []).includes(
                      "public-information-image"
                  )
              );

    return (
        <Accordion slotProps={{ transition: { timeout: 100 } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">
                    View public information
                </Typography>
            </AccordionSummary>

            <AccordionDetails>
                <PublicInformationCard publicInformation={publicInformation} />
                {publicInformation?.approval ? (
                    <Box
                        sx={{
                            mt: 2,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-end",
                            gap: 2,
                            flexWrap: "wrap",
                        }}
                    >
                        <Box sx={{ flex: 1, minWidth: 240 }}>
                            {uploadedPublicFileNames.length > 0 ? (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Uploaded here:{" "}
                                    {uploadedPublicFileNames.join(", ")}. To
                                    view these files, see the "View files"
                                    section.
                                </Typography>
                            ) : (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    Uploaded public images will appear in the
                                    "View files" section.
                                </Typography>
                            )}
                        </Box>
                        <FileUploadButton
                            buttonLabel="Add public image"
                            dialogTitle="Add public image"
                            uploadButtonLabel="Upload image"
                            accept="image/*"
                            showTags={false}
                            onUploadFile={onUploadFile}
                        />
                    </Box>
                ) : null}
            </AccordionDetails>
        </Accordion>
    );
}

import React from "react";
import { Link } from "react-router-dom";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Card,
    CardContent,
    Chip,
    Grid,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Theme,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import HttpIcon from "@mui/icons-material/Http";
import Person from "../../../../interfaces/Person.ts";

interface ResponsibleUsersAccordionProps {
    principalInvestigator: Person | null;
    personOfContact: Person | null;
    theme: Theme;
}

interface ResponsibleUserCardProps {
    person: Person | null;
    emptyLabel: string;
    chipLabel: string;
    theme: Theme;
}

function ResponsibleUserCard({
    person,
    emptyLabel,
    chipLabel,
    theme,
}: ResponsibleUserCardProps): React.ReactElement {
    return (
        <Card
            variant="outlined"
            sx={{
                width: "100%",
                height: "100%",
                minHeight: "100px",
                position: "relative",
            }}
        >
            {person === null ? (
                <CardContent
                    sx={{
                        width: "100%",
                        height: "100%",
                        padding: 0,
                    }}
                >
                    <Typography
                        variant="h5"
                        component="div"
                        sx={{
                            position: "absolute",
                            top: "50%",
                            marginTop: "-0.8em",
                            width: "100%",
                            textAlign: "center",
                        }}
                    >
                        {emptyLabel}
                    </Typography>
                </CardContent>
            ) : (
                <CardContent>
                    <Chip
                        label={chipLabel}
                        sx={{
                            position: "absolute",
                            right: "10px",
                            top: "10px",
                        }}
                    />
                    <Typography
                        sx={{ fontSize: 14 }}
                        align="center"
                        color="text.secondary"
                        gutterBottom
                    >
                        {person.title === null ? <>&nbsp;</> : person.title}
                    </Typography>
                    <Typography variant="h5" align="center" component="div">
                        <Box
                            sx={{
                                "&:hover": {
                                    color: theme.palette.primary.main,
                                },
                            }}
                            component="span"
                        >
                            <Link
                                to={`/PersonSearch/${person._id}`}
                                style={{
                                    textDecoration: "none",
                                    color: "inherit",
                                }}
                            >
                                {person.firstname} {person.lastname}
                            </Link>
                        </Box>
                    </Typography>
                    <List dense>
                        <ListItem>
                            <ListItemIcon>
                                <PersonIcon />
                            </ListItemIcon>
                            <ListItemText>
                                {person.username === null ? (
                                    <i>N/A</i>
                                ) : (
                                    person.username
                                )}
                            </ListItemText>
                        </ListItem>
                        <ListItem>
                            <ListItemIcon>
                                <EmailIcon />
                            </ListItemIcon>
                            <ListItemText>
                                {person.email === null ? (
                                    <i>N/A</i>
                                ) : (
                                    person.email
                                )}
                            </ListItemText>
                        </ListItem>
                        <ListItem>
                            <ListItemIcon>
                                <PhoneIcon />
                            </ListItemIcon>
                            <ListItemText>
                                {person.phone === null ? (
                                    <i>N/A</i>
                                ) : (
                                    person.phone
                                )}
                            </ListItemText>
                        </ListItem>
                        <ListItem>
                            <ListItemIcon>
                                <HttpIcon />
                            </ListItemIcon>
                            <ListItemText>
                                {person.homepage === null ? (
                                    <i>N/A</i>
                                ) : (
                                    <a
                                        href={person.homepage}
                                        style={{
                                            textDecoration: "none",
                                            color: theme.palette.primary.main,
                                        }}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Go to website
                                    </a>
                                )}
                            </ListItemText>
                        </ListItem>
                    </List>
                </CardContent>
            )}
        </Card>
    );
}

export default function ResponsibleUsersAccordion({
    principalInvestigator,
    personOfContact,
    theme,
}: ResponsibleUsersAccordionProps): React.ReactElement {
    return (
        <Accordion slotProps={{ transition: { timeout: 100 } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">View responsible users</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Grid container spacing={1}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <ResponsibleUserCard
                            person={principalInvestigator}
                            emptyLabel="no PI available"
                            chipLabel="PI"
                            theme={theme}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <ResponsibleUserCard
                            person={personOfContact}
                            emptyLabel="no PC available"
                            chipLabel="PC"
                            theme={theme}
                        />
                    </Grid>
                </Grid>
            </AccordionDetails>
        </Accordion>
    );
}

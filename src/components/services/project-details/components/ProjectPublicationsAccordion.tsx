import React from "react";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    Grid,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import IconButton from "@mui/material/IconButton";
import Publication from "../../../../interfaces/Publication.ts";
import PublicationList from "../PublicationList.tsx";

type PublicationSubmissionType = "bibtex" | "doi";
type PublicationFormType =
    "doi" | "bibtex" | "bachelor" | "master" | "phd" | "other";

interface PublicationAuthorForm {
    firstName: string;
    lastName: string;
}

interface PublicationFormState {
    type: PublicationFormType;
    content: string;
    title: string;
    year: string;
    organization: string;
    abstract: string;
    authors: PublicationAuthorForm[];
}

interface ProjectPublicationsAccordionProps {
    publications: Publication[];
    onAddPublication: (publication: {
        type: PublicationSubmissionType;
        content: string;
        abstract?: string | null;
    }) => void;
    currentUserName: string;
    currentOrganizationName: string;
}

function splitName(name: string): PublicationAuthorForm {
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
        return {
            firstName: "",
            lastName: "",
        };
    }

    const nameParts = trimmedName.split(/\s+/);
    if (nameParts.length === 1) {
        return {
            firstName: "",
            lastName: nameParts[0],
        };
    }

    return {
        firstName: nameParts.slice(0, -1).join(" "),
        lastName: nameParts[nameParts.length - 1],
    };
}

function createInitialPublicationForm(
    type: PublicationFormType,
    currentUserName: string,
    currentOrganizationName: string
): PublicationFormState {
    return {
        type,
        content: "",
        title: "",
        year: new Date().getFullYear().toString(),
        organization: currentOrganizationName,
        abstract: "",
        authors: [splitName(currentUserName)],
    };
}

function normalizeDoi(value: string): string {
    return value
        .trim()
        .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
        .replace(/^doi:\s*/i, "");
}

function isValidDoi(value: string): boolean {
    const doi = normalizeDoi(value);
    return /^10\.\d{4,9}\/[-._;()/:A-Z0-9]+$/i.test(doi);
}

function hasBalancedBraces(value: string): boolean {
    let balance = 0;

    for (const character of value) {
        if (character === "{") {
            balance += 1;
        } else if (character === "}") {
            balance -= 1;
            if (balance < 0) {
                return false;
            }
        }
    }

    return balance === 0;
}

function looksLikeBibtex(value: string): boolean {
    const trimmedValue = value.trim();
    return (
        /^@\w+\s*{\s*[^,]+,/is.test(trimmedValue) &&
        /=/s.test(trimmedValue) &&
        trimmedValue.endsWith("}") &&
        hasBalancedBraces(trimmedValue)
    );
}

function toCiteKey(authors: PublicationAuthorForm[], year: string): string {
    const firstAuthor = authors.find(
        (author) => author.lastName.trim().length > 0
    );
    const lastName =
        firstAuthor?.lastName.replace(/[^A-Za-z0-9]/g, "") || "Author1";

    return `${lastName}${year}`;
}

function toBibtexAuthor(author: PublicationAuthorForm): string {
    const firstName = author.firstName.trim();
    const lastName = author.lastName.trim();

    if (firstName.length === 0) {
        return lastName;
    }

    return `${lastName}, ${firstName}`;
}

function buildBibtexContent(form: PublicationFormState): string {
    const entryType =
        form.type === "master"
            ? "@mastersthesis"
            : form.type === "phd"
              ? "@phdthesis"
              : "@misc";
    const lines = [
        `${entryType}{${toCiteKey(form.authors, form.year)},`,
        `  author = {${form.authors.map(toBibtexAuthor).join(" and ")}},`,
        `  title = {${form.title.trim()}},`,
        `  year = {${form.year.trim()}},`,
    ];

    if (form.type === "bachelor") {
        lines.push(`  note = {Bachelor's thesis},`);
    }

    lines.push(`  school = {${form.organization.trim()}},`);
    lines.push("}");

    return lines.join("\n");
}

function validatePublicationForm(form: PublicationFormState): string | null {
    if (form.type === "doi") {
        return isValidDoi(form.content) ? null : "Please enter a valid DOI.";
    }

    if (form.type === "bibtex") {
        return looksLikeBibtex(form.content)
            ? null
            : "Please enter valid BibTeX syntax.";
    }

    if (form.title.trim().length === 0) {
        return "Please enter a title.";
    }

    if (!/^\d{4}$/.test(form.year.trim())) {
        return "Please enter a valid year.";
    }

    if (
        form.authors.some(
            (author) =>
                author.firstName.trim().length === 0 &&
                author.lastName.trim().length === 0
        )
    ) {
        return "Please complete or remove empty author rows.";
    }

    if (
        form.authors.filter((author) => author.lastName.trim().length > 0)
            .length === 0
    ) {
        return "Please enter at least one author.";
    }

    if (form.organization.trim().length === 0) {
        return "Please enter an organization.";
    }

    return null;
}

export default function ProjectPublicationsAccordion({
    publications,
    onAddPublication,
    currentUserName,
    currentOrganizationName,
}: ProjectPublicationsAccordionProps): React.ReactElement {
    const [open, setOpen] = React.useState<boolean>(false);
    const [newPublication, setNewPublication] =
        React.useState<PublicationFormState>(
            createInitialPublicationForm(
                "doi",
                currentUserName,
                currentOrganizationName
            )
        );

    const validationError = validatePublicationForm(newPublication);

    function resetDialog(type: PublicationFormType = "doi") {
        setNewPublication(
            createInitialPublicationForm(
                type,
                currentUserName,
                currentOrganizationName
            )
        );
        setOpen(false);
    }

    function openDialog() {
        setNewPublication(
            createInitialPublicationForm(
                "doi",
                currentUserName,
                currentOrganizationName
            )
        );
        setOpen(true);
    }

    function updateAuthor(
        index: number,
        key: keyof PublicationAuthorForm,
        value: string
    ) {
        setNewPublication((previousValue) => ({
            ...previousValue,
            authors: previousValue.authors.map((author, authorIndex) =>
                authorIndex === index ? { ...author, [key]: value } : author
            ),
        }));
    }

    function submitPublication() {
        if (validationError !== null) {
            return;
        }

        if (newPublication.type === "doi") {
            onAddPublication({
                type: "doi",
                content: normalizeDoi(newPublication.content),
            });
        } else if (newPublication.type === "bibtex") {
            onAddPublication({
                type: "bibtex",
                content: newPublication.content.trim(),
            });
        } else {
            onAddPublication({
                type: "bibtex",
                content: buildBibtexContent(newPublication),
                abstract:
                    newPublication.abstract.trim().length > 0
                        ? newPublication.abstract.trim()
                        : null,
            });
        }

        resetDialog();
    }

    return (
        <Accordion slotProps={{ transition: { timeout: 100 } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography component="span">View publications</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <PublicationList publications={publications} />
                <Button
                    variant="contained"
                    sx={{
                        mt: 3,
                        mb: 2,
                        ml: { xs: 0, sm: "auto" },
                        display: "flex",
                    }}
                    onClick={openDialog}
                >
                    <AddIcon />
                    Add publication
                </Button>
                <Dialog
                    open={open}
                    onClose={() => resetDialog()}
                    maxWidth="md"
                    fullWidth
                >
                    <DialogTitle>Add new publication</DialogTitle>
                    <DialogContent>
                        <FormControl fullWidth sx={{ mt: 2 }}>
                            <InputLabel>Type</InputLabel>
                            <Select
                                label="Type"
                                value={newPublication.type}
                                onChange={(event) => {
                                    setNewPublication(
                                        createInitialPublicationForm(
                                            event.target
                                                .value as PublicationFormType,
                                            currentUserName,
                                            currentOrganizationName
                                        )
                                    );
                                }}
                            >
                                <MenuItem value="doi">DOI</MenuItem>
                                <MenuItem value="bibtex">BibTeX</MenuItem>
                                <MenuItem value="bachelor">
                                    Bachelor's thesis
                                </MenuItem>
                                <MenuItem value="master">
                                    Master's thesis
                                </MenuItem>
                                <MenuItem value="phd">PhD thesis</MenuItem>
                                <MenuItem value="other">Other</MenuItem>
                            </Select>
                        </FormControl>
                        {newPublication.type === "doi" ||
                        newPublication.type === "bibtex" ? (
                            <TextField
                                label={
                                    newPublication.type === "bibtex"
                                        ? "BibTeX"
                                        : "DOI"
                                }
                                variant="outlined"
                                multiline={newPublication.type === "bibtex"}
                                rows={newPublication.type === "bibtex" ? 6 : 1}
                                value={newPublication.content}
                                onChange={(event) => {
                                    setNewPublication({
                                        ...newPublication,
                                        content: event.currentTarget.value,
                                    });
                                }}
                                error={validationError !== null}
                                helperText={validationError ?? " "}
                                fullWidth
                                sx={{ mt: 2 }}
                            />
                        ) : (
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                {newPublication.authors.map(
                                    (author, index: number) => (
                                        <React.Fragment key={index}>
                                            <Grid size={{ xs: 12 }}>
                                                <Typography variant="subtitle2">
                                                    Author {index + 1}
                                                </Typography>
                                            </Grid>
                                            <Grid size={{ xs: 12, sm: 5 }}>
                                                <TextField
                                                    label="First name"
                                                    value={author.firstName}
                                                    onChange={(event) => {
                                                        updateAuthor(
                                                            index,
                                                            "firstName",
                                                            event.target.value
                                                        );
                                                    }}
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 10, sm: 5 }}>
                                                <TextField
                                                    label="Last name"
                                                    value={author.lastName}
                                                    onChange={(event) => {
                                                        updateAuthor(
                                                            index,
                                                            "lastName",
                                                            event.target.value
                                                        );
                                                    }}
                                                    fullWidth
                                                />
                                            </Grid>
                                            <Grid
                                                size={{ xs: 2, sm: 2 }}
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                <IconButton
                                                    onClick={() => {
                                                        setNewPublication(
                                                            (
                                                                previousValue
                                                            ) => ({
                                                                ...previousValue,
                                                                authors:
                                                                    previousValue
                                                                        .authors
                                                                        .length >
                                                                    1
                                                                        ? previousValue.authors.filter(
                                                                              (
                                                                                  _author,
                                                                                  authorIndex
                                                                              ) =>
                                                                                  authorIndex !==
                                                                                  index
                                                                          )
                                                                        : previousValue.authors,
                                                            })
                                                        );
                                                    }}
                                                    disabled={
                                                        newPublication.authors
                                                            .length === 1
                                                    }
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Grid>
                                        </React.Fragment>
                                    )
                                )}

                                <Grid size={{ xs: 12 }}>
                                    <Button
                                        startIcon={<AddIcon />}
                                        onClick={() => {
                                            setNewPublication(
                                                (previousValue) => ({
                                                    ...previousValue,
                                                    authors: [
                                                        ...previousValue.authors,
                                                        {
                                                            firstName: "",
                                                            lastName: "",
                                                        },
                                                    ],
                                                })
                                            );
                                        }}
                                    >
                                        Add author
                                    </Button>
                                </Grid>

                                <Grid size={{ xs: 12 }}>
                                    <TextField
                                        label="Title"
                                        value={newPublication.title}
                                        onChange={(event) => {
                                            setNewPublication({
                                                ...newPublication,
                                                title: event.target.value,
                                            });
                                        }}
                                        fullWidth
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        label="Year"
                                        value={newPublication.year}
                                        onChange={(event) => {
                                            setNewPublication({
                                                ...newPublication,
                                                year: event.target.value,
                                            });
                                        }}
                                        fullWidth
                                    />
                                </Grid>

                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <TextField
                                        label="Organization"
                                        value={newPublication.organization}
                                        onChange={(event) => {
                                            setNewPublication({
                                                ...newPublication,
                                                organization:
                                                    event.target.value,
                                            });
                                        }}
                                        helperText="Use the organization, not the institute."
                                        fullWidth
                                    />
                                </Grid>

                                <Grid size={{ xs: 12 }}>
                                    <TextField
                                        label="Abstract"
                                        value={newPublication.abstract}
                                        onChange={(event) => {
                                            setNewPublication({
                                                ...newPublication,
                                                abstract: event.target.value,
                                            });
                                        }}
                                        multiline
                                        minRows={4}
                                        fullWidth
                                    />
                                </Grid>

                                {validationError === null ? null : (
                                    <Grid size={{ xs: 12 }}>
                                        <Typography
                                            color="error"
                                            variant="body2"
                                        >
                                            {validationError}
                                        </Typography>
                                    </Grid>
                                )}
                            </Grid>
                        )}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => resetDialog()}>Cancel</Button>
                        <Button
                            variant="contained"
                            onClick={submitPublication}
                            disabled={validationError !== null}
                        >
                            Add publication
                        </Button>
                    </DialogActions>
                </Dialog>
            </AccordionDetails>
        </Accordion>
    );
}

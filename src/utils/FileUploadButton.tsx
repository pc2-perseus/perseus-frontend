import React from "react";
import {
    Autocomplete,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    SxProps,
    TextField,
    Theme,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import getFileTagSuggestions from "../api/project-details/getFileTagSuggestions";

const VisuallyHiddenInput = styled("input")({
    clip: "rect(0 0 0 0)",
    clipPath: "inset(50%)",
    height: 1,
    overflow: "hidden",
    position: "absolute",
    bottom: 0,
    left: 0,
    whiteSpace: "nowrap",
    width: 1,
});

interface FileUploadButtonProps {
    onUploadFile: (file: File, tags: string[]) => void;
    accept?: string;
    buttonLabel?: string;
    dialogTitle?: string;
    uploadButtonLabel?: string;
    showTags?: boolean;
    defaultTags?: string[];
    sx?: SxProps<Theme>;
}

const EMPTY_TAGS: string[] = [];

export default function FileUploadButton({
    onUploadFile,
    accept,
    buttonLabel = "Add file",
    dialogTitle = "Add file",
    uploadButtonLabel = "Upload",
    showTags = true,
    defaultTags = EMPTY_TAGS,
    sx,
}: FileUploadButtonProps): React.ReactElement {
    const [open, setOpen] = React.useState<boolean>(false);
    const [newFile, setNewFile] = React.useState<File | null>(null);
    const [tagSuggestions, setTagSuggestions] = React.useState<string[]>([]);
    const [newFileTags, setNewFileTags] = React.useState<string[]>(defaultTags);

    const resetDialog = React.useCallback(() => {
        setNewFile(null);
        setNewFileTags(defaultTags);
        setOpen(false);
    }, [defaultTags]);

    const openDialog = React.useCallback(() => {
        if (showTags) {
            getFileTagSuggestions().then((result: string[]) => {
                setTagSuggestions(result);
            });
        }
        setOpen(true);
    }, [showTags]);

    React.useEffect(() => {
        if (!open) {
            setNewFileTags(defaultTags);
        }
    }, [defaultTags, open]);

    return (
        <>
            <Button
                variant="contained"
                sx={sx}
                onClick={openDialog}
                startIcon={<AddIcon />}
            >
                {buttonLabel}
            </Button>
            <Dialog open={open} onClose={resetDialog} maxWidth="md" fullWidth>
                <DialogTitle>{dialogTitle}</DialogTitle>
                <DialogContent sx={{ textAlign: "center" }}>
                    <Button
                        component="label"
                        role={undefined}
                        variant="contained"
                        disabled={newFile !== null}
                        tabIndex={-1}
                        startIcon={<CloudUploadIcon />}
                    >
                        {newFile === null ? "Select file" : newFile.name}
                        <VisuallyHiddenInput
                            type="file"
                            accept={accept}
                            onChange={(event) => {
                                const selectedFiles = event.target.files;
                                if (selectedFiles !== null) {
                                    setNewFile(selectedFiles[0]);
                                }
                            }}
                        />
                    </Button>
                    {showTags ? (
                        <Autocomplete
                            freeSolo
                            multiple
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Tags"
                                    helperText="Use the enter key to add a tag, otherwise they will not be saved!"
                                />
                            )}
                            value={newFileTags}
                            onChange={(_, newValues) => {
                                setNewFileTags([...newValues]);
                            }}
                            options={tagSuggestions}
                            sx={{ mt: 2 }}
                        />
                    ) : null}
                </DialogContent>
                <DialogActions>
                    <Button onClick={resetDialog}>Cancel</Button>
                    <Button
                        variant="contained"
                        disabled={newFile === null}
                        onClick={() => {
                            if (newFile !== null) {
                                onUploadFile(newFile, newFileTags);
                            }
                            resetDialog();
                        }}
                    >
                        {uploadButtonLabel}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}

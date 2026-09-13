import React from "react";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    FormControl,
    FormControlLabel,
    FormHelperText,
    FormLabel,
    IconButton,
    Radio,
    RadioGroup,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import NavigationItemIcon from "../../NavigationItemIcon.tsx";

const MAX_IMAGE_SIZE_BYTES: number = 25 * 1024 * 1024;

export type ServiceCatalogIconType = "predefined" | "file-upload";

interface ServiceCatalogItemIconFieldsProps {
    iconType: ServiceCatalogIconType;
    predefinedIcon: string | null;
    existingImageUrl: string | null;
    selectedImageFile: File | null;
    fileError: string | null;
    onIconTypeChange: (iconType: ServiceCatalogIconType) => void;
    onPredefinedIconChange: (icon: string | null) => void;
    onSelectedImageFileChange: (
        file: File | null,
        error: string | null
    ) => void;
}

function ImagePreview({
    src,
    alt,
}: {
    src: string;
    alt: string;
}): React.ReactElement {
    const [hasError, setHasError] = React.useState<boolean>(false);

    if (hasError) {
        return (
            <Box
                sx={{
                    width: 96,
                    height: 96,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 1,
                    px: 1,
                    textAlign: "center",
                }}
            >
                <Typography variant="caption" color="text.secondary">
                    Image preview unavailable
                </Typography>
            </Box>
        );
    }

    return (
        <Box
            component="img"
            src={src}
            alt={alt}
            onError={() => setHasError(true)}
            sx={{
                width: 96,
                height: 96,
                objectFit: "contain",
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
            }}
        />
    );
}

export default function ServiceCatalogItemIconFields({
    iconType,
    predefinedIcon,
    existingImageUrl,
    selectedImageFile,
    fileError,
    onIconTypeChange,
    onPredefinedIconChange,
    onSelectedImageFileChange,
}: ServiceCatalogItemIconFieldsProps): React.ReactElement {
    const [localPreviewUrl, setLocalPreviewUrl] = React.useState<string | null>(
        null
    );

    React.useEffect(() => {
        if (selectedImageFile === null) {
            setLocalPreviewUrl(null);
            return;
        }

        const objectUrl: string = URL.createObjectURL(selectedImageFile);
        setLocalPreviewUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedImageFile]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file: File | undefined = event.currentTarget.files?.[0];
        event.currentTarget.value = "";

        if (file === undefined) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            onSelectedImageFileChange(
                selectedImageFile,
                "Please select an image file."
            );
            return;
        }

        if (file.size > MAX_IMAGE_SIZE_BYTES) {
            onSelectedImageFileChange(
                selectedImageFile,
                "Image files must be 25 MB or smaller."
            );
            return;
        }

        onSelectedImageFileChange(file, null);
    };

    return (
        <Stack spacing={2}>
            <FormControl required>
                <FormLabel id="service-catalog-icon-type-label">
                    Icon type
                </FormLabel>
                <RadioGroup
                    row
                    aria-labelledby="service-catalog-icon-type-label"
                    value={iconType}
                    onChange={(event) =>
                        onIconTypeChange(
                            event.target.value as ServiceCatalogIconType
                        )
                    }
                >
                    <FormControlLabel
                        value="predefined"
                        control={<Radio />}
                        label="Pre-defined"
                    />
                    <FormControlLabel
                        value="file-upload"
                        control={<Radio />}
                        label="File upload"
                    />
                </RadioGroup>
            </FormControl>

            {iconType === "predefined" ? (
                <Stack spacing={1}>
                    <Autocomplete
                        options={NavigationItemIcon.iconNames}
                        value={predefinedIcon}
                        onChange={(_, icon) => onPredefinedIconChange(icon)}
                        renderOption={(props, icon) => (
                            <Box component="li" {...props} sx={{ gap: 1 }}>
                                <NavigationItemIcon icon={icon} />
                                {icon}
                            </Box>
                        )}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Pre-defined icon"
                                required
                                error={predefinedIcon === null}
                                helperText={
                                    predefinedIcon === null
                                        ? "Pre-defined icon is required."
                                        : "Choose a Material UI icon supported by the backend."
                                }
                            />
                        )}
                    />
                    {existingImageUrl !== null ? (
                        <Stack direction="row" spacing={2} alignItems="center">
                            <ImagePreview
                                key={existingImageUrl}
                                src={existingImageUrl}
                                alt="Existing server-side service icon"
                            />
                            <Typography variant="body2" color="text.secondary">
                                Existing server-side image takes precedence.
                                Select File upload to replace it.
                            </Typography>
                        </Stack>
                    ) : null}
                </Stack>
            ) : (
                <Stack spacing={1}>
                    <Button
                        component="label"
                        variant="outlined"
                        startIcon={<CloudUploadIcon />}
                    >
                        Icon file upload
                        <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleFileChange}
                        />
                    </Button>
                    <FormHelperText>
                        Select an image up to 25 MB. It will be uploaded after
                        the service itself is saved.
                    </FormHelperText>
                    {fileError !== null ? (
                        <Alert severity="error">{fileError}</Alert>
                    ) : null}
                    {existingImageUrl !== null ? (
                        <Stack direction="row" spacing={2} alignItems="center">
                            <ImagePreview
                                key={existingImageUrl}
                                src={existingImageUrl}
                                alt="Existing server-side service icon"
                            />
                            <Typography variant="body2" color="text.secondary">
                                Existing server-side image
                            </Typography>
                        </Stack>
                    ) : null}
                    {selectedImageFile !== null && localPreviewUrl !== null ? (
                        <Stack direction="row" spacing={2} alignItems="center">
                            <ImagePreview
                                key={localPreviewUrl}
                                src={localPreviewUrl}
                                alt={`Local preview of ${selectedImageFile.name}`}
                            />
                            <Stack spacing={0.5}>
                                <Typography variant="body2">
                                    Newly selected local image:{" "}
                                    {selectedImageFile.name}
                                </Typography>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    This file has not been uploaded.
                                </Typography>
                            </Stack>
                            <IconButton
                                aria-label="Remove selected image"
                                onClick={() =>
                                    onSelectedImageFileChange(null, null)
                                }
                            >
                                <DeleteOutlineIcon />
                            </IconButton>
                        </Stack>
                    ) : null}
                </Stack>
            )}
        </Stack>
    );
}

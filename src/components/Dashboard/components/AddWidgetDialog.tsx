import * as React from "react";
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Tab,
    Tabs,
    Typography,
    Tooltip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export type AddableWidget = {
    id: string;
    name: string;
    description?: string;
    category?: string; // "General" if not provided
};

export type AddWidgetDialogProps = {
    open: boolean;
    onClose: () => void;

    // Legacy prop: list of addable widgets (what you already pass today)
    widgets: AddableWidget[];

    // NEW (optional): when provided, we show ALL widgets by category and
    // disable the ones listed in addedIds.
    allWidgets?: AddableWidget[];
    addedIds?: string[];

    // Just a visual hint toggle; we’ll keep it but it’s not required.
    showAdded?: boolean;

    onSelect: (id: string) => void;
};

export default function AddWidgetDialog({
    open,
    onClose,
    widgets,
    onSelect,
    // NEW optional:
    allWidgets,
    addedIds,
    showAdded = true,
}: AddWidgetDialogProps) {
    // Decide source of truth:
    // - If allWidgets + addedIds exist => show ALL (disable added)
    // - Else => fall back to legacy (only `widgets`)
    const useCatalogMode = Array.isArray(allWidgets) && Array.isArray(addedIds);
    const catalog = useCatalogMode ? (allWidgets as AddableWidget[]) : widgets;
    const addedSet = React.useMemo(
        () => new Set(useCatalogMode ? (addedIds as string[]) : []),
        [useCatalogMode, addedIds]
    );

    // group by category; keep original order stable, sort A–Z by name within groups
    const groups = React.useMemo(() => {
        const byCat = new Map<string, AddableWidget[]>();
        for (const w of catalog) {
            const cat = w.category ?? "General";
            if (!byCat.has(cat)) byCat.set(cat, []);
            byCat.get(cat)!.push(w);
        }
        const out = Array.from(byCat.entries()).sort(([a], [b]) =>
            a.localeCompare(b)
        );
        for (const [, arr] of out)
            arr.sort((a, b) => a.name.localeCompare(b.name));
        return out;
    }, [catalog]);

    const [tab, setTab] = React.useState(0);
    const [accOpen, setAccOpen] = React.useState<string | false>(false);

    const renderItem = (w: AddableWidget) => {
        const isAdded = useCatalogMode ? addedSet.has(w.id) : false;
        return (
            <Tooltip
                key={w.id}
                title={isAdded ? "Already on dashboard" : "Add to dashboard"}
                placement="right"
                arrow
            >
                <span>
                    <ListItemButton
                        onClick={() => !isAdded && onSelect(w.id)}
                        disabled={isAdded}
                        sx={{
                            borderRadius: 1.5,
                            mb: 0.5,
                            "&.Mui-disabled": {
                                opacity: 0.55,
                                backgroundColor: (t) => t.palette.action.hover,
                                cursor: "not-allowed",
                            },
                            ...(isAdded
                                ? {}
                                : {
                                      transition:
                                          "transform 120ms ease, box-shadow 120ms ease",
                                      "&:hover": {
                                          transform: "translateY(-1px)",
                                          boxShadow: (t) => t.shadows[2],
                                      },
                                  }),
                        }}
                    >
                        <ListItemIcon
                            sx={{
                                minWidth: 36,
                                color: isAdded
                                    ? "success.main"
                                    : "primary.main",
                                opacity: isAdded ? 0.9 : 1,
                            }}
                        >
                            {isAdded ? (
                                <CheckCircleIcon />
                            ) : (
                                <AddCircleOutlineIcon />
                            )}
                        </ListItemIcon>
                        <ListItemText
                            primary={
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                    }}
                                >
                                    <span>{w.name}</span>
                                    {/* {useCatalogMode && isAdded && showAdded && (
                    <Chip
                      label="Added"
                      size="small"
                      color="success"
                      variant="outlined"
                      sx={{
                        height: 20,
                        "& .MuiChip-label": { px: 0.75, py: 0.25 },
                      }}
                    />
                  )} */}
                                </Box>
                            }
                            secondary={w.description}
                        />
                    </ListItemButton>
                </span>
            </Tooltip>
        );
    };

    const renderTabPanel = (cat: string, items: AddableWidget[], i: number) => {
        // In catalog mode, sort by availability: available first, then added (disabled)
        const sorted = useCatalogMode
            ? [...items].sort((a, b) => {
                  const aa = addedSet.has(a.id) ? 1 : 0;
                  const bb = addedSet.has(b.id) ? 1 : 0;
                  return aa - bb || a.name.localeCompare(b.name);
              })
            : items;

        return (
            <div
                key={cat}
                role="tabpanel"
                hidden={tab !== i}
                id={`panel-${i}`}
                aria-labelledby={`tab-${i}`}
            >
                <Box sx={{ p: 2, display: tab === i ? "block" : "none" }}>
                    {sorted.length === 0 ? (
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>
                            No widgets available
                        </Typography>
                    ) : (
                        <List dense disablePadding>
                            {sorted.map(renderItem)}
                        </List>
                    )}
                </Box>
            </div>
        );
    };

    const renderAccordion = (cat: string, items: AddableWidget[]) => {
        const sorted = useCatalogMode
            ? [...items].sort((a, b) => {
                  const aa = addedSet.has(a.id) ? 1 : 0;
                  const bb = addedSet.has(b.id) ? 1 : 0;
                  return aa - bb || a.name.localeCompare(b.name);
              })
            : items;

        const availableCount = useCatalogMode
            ? sorted.filter((w) => !addedSet.has(w.id)).length
            : sorted.length;
        const addedCount = useCatalogMode ? sorted.length - availableCount : 0;

        return (
            <Accordion
                key={cat}
                expanded={accOpen === cat}
                onChange={(_, open) => setAccOpen(open ? cat : false)}
            >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography sx={{ fontWeight: 600 }}>
                        {cat}
                        <Typography
                            component="span"
                            sx={{
                                ml: 1,
                                color: "text.secondary",
                                fontWeight: 400,
                            }}
                        >
                            ({availableCount} available
                            {useCatalogMode && showAdded
                                ? ` • ${addedCount} added`
                                : ""}
                            )
                        </Typography>
                    </Typography>
                </AccordionSummary>
                <AccordionDetails>
                    {sorted.length === 0 ? (
                        <Typography variant="body2" sx={{ opacity: 0.7 }}>
                            No widgets available
                        </Typography>
                    ) : (
                        <List dense disablePadding>
                            {sorted.map(renderItem)}
                        </List>
                    )}
                </AccordionDetails>
            </Accordion>
        );
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth={false}
            maxWidth={false}
            scroll="paper"
            PaperProps={{
                sx: {
                    width: 860, // <= fix width (px or 'vw')
                    height: 600, // <= fix height
                    maxWidth: "95vw", // <= responsive guard
                    maxHeight: "90vh",
                    display: "flex",
                    flexDirection: "column",
                },
            }}
        >
            <DialogTitle>Select a widget to add</DialogTitle>
            <DialogContent
                dividers
                sx={{
                    flex: "1 1 auto", // take remaining space
                    overflow: "auto", // scroll here when overflowing
                    p: 0, // optional: tighten padding
                }}
            >
                <Box sx={{ display: { xs: "none", md: "block" } }}>
                    <Box
                        sx={{
                            position: "sticky",
                            top: 0,
                            zIndex: 1,
                            borderBottom: 1,
                            borderColor: "divider",
                        }}
                    >
                        <Tabs
                            value={tab}
                            onChange={(_, v) => setTab(v)}
                            variant="scrollable"
                            scrollButtons="auto"
                        >
                            {groups.map(([cat], i) => (
                                <Tab
                                    key={cat}
                                    id={`tab-${i}`}
                                    aria-controls={`panel-${i}`}
                                    label={
                                        <Typography
                                            sx={{
                                                fontWeight: 600,
                                                textTransform: "none",
                                                fontSize: "0.95rem",
                                            }}
                                        >
                                            {cat}
                                        </Typography>
                                    }
                                />
                            ))}
                        </Tabs>
                    </Box>

                    {groups.map(([cat, items], i) =>
                        renderTabPanel(cat, items, i)
                    )}
                </Box>

                <Box sx={{ display: { xs: "block", md: "none" } }}>
                    {groups.map(([cat, items]) => renderAccordion(cat, items))}
                </Box>
            </DialogContent>
            <DialogActions sx={{ flex: "0 0 auto" }}>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
}

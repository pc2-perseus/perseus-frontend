import * as React from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from "@mui/material";
import { alpha, styled } from "@mui/material/styles";

export type TableWidgetProps = {
    id: string;
    name: string;
    description?: string;
    category?: string;
    data: (string | number)[][];
    headers?: string[];
};

const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
    overflowX: "auto",
    maxWidth: "100%",
    colorScheme: theme.palette.mode,

    // Keep the browser aligned with the current theme while hiding the custom
    // scrollbar until the user interacts with the table area.
    scrollbarWidth: "thin",
    scrollbarColor: "transparent transparent",

    "&::-webkit-scrollbar": {
        height: 8,
    },
    "&::-webkit-scrollbar-track": {
        backgroundColor: "transparent",
        borderRadius: 999,
    },
    "&::-webkit-scrollbar-thumb": {
        backgroundColor: "transparent",
        borderRadius: 999,
    },
    "&:hover": {
        scrollbarColor: `${alpha(theme.palette.primary.main, 0.7)} ${
            theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.12)
                : alpha(theme.palette.common.black, 0.12)
        }`,
    },
    "&:hover::-webkit-scrollbar-track": {
        backgroundColor:
            theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.18)
                : alpha(theme.palette.common.black, 0.18),
    },
    "&:hover::-webkit-scrollbar-thumb": {
        backgroundColor: theme.palette.primary.main,
    },
    "&:hover::-webkit-scrollbar-thumb:hover": {
        backgroundColor: theme.palette.primary.dark,
    },
}));

const TableWidget: React.FC<TableWidgetProps> & {
    __asDashboardWidget?: (p: TableWidgetProps) => {
        id: string;
        name: string;
        description?: string;
        category?: string;
        component: React.ReactNode;
    };
} = () => null;
TableWidget.__asDashboardWidget = (props) => {
    const table = (
        <StyledTableContainer>
            <Table
                sx={{ minWidth: 650 }}
                size="small"
                aria-label={`${props.name} table`}
            >
                {props.headers?.length ? (
                    <TableHead>
                        <TableRow>
                            {props.headers.map((h, i) => (
                                <TableCell
                                    key={`h-${i}`}
                                    sx={{
                                        fontWeight: "bold",
                                        fontSize: "1rem",
                                        backgroundColor: "action.hover",
                                    }}
                                >
                                    {h}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                ) : null}
                <TableBody>
                    {props.data.map((row, r) => (
                        <TableRow
                            key={`r-${r}`}
                            sx={{
                                "&:last-child td, &:last-child th": {
                                    border: 0,
                                },
                            }}
                        >
                            {row.map((cell, c) => (
                                <TableCell key={`c-${r}-${c}`}>
                                    {cell}
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </StyledTableContainer>
    );

    return {
        id: props.id,
        name: props.name,
        description: props.description,
        category: props.category ?? "General",
        component: table,
    };
};

export default TableWidget;

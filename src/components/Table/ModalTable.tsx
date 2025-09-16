import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableFooter,
} from "@mui/material";
import { styled } from "@mui/material/styles";

const DefTableHead = styled(TableHead)(({ theme }) => ({
  "& .MuiTableCell-root ": {
    borderBottom: `1px solid ${theme.palette.secondary[700]}`,
    fontSize: "14px",
    fontWeight: "600px",
  },
}));

const DefTableBody = styled(TableBody)(({ theme }) => ({
  "& .MuiTableRow-root:nth-of-type(even)": {
    backgroundColor: theme.palette.secondary[200],
  },
}));

const DefTableCell = styled(TableCell)(() => ({
  padding: "0.3rem",
}));

export default function ModalTable({ data, columns }) {
  const table = useReactTable({
    data: data,
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <TableContainer>
      <Table>
        <DefTableHead>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <DefTableCell key={header.id} sx={{ fontSize: "1rem" }}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </DefTableCell>
              ))}
            </TableRow>
          ))}
        </DefTableHead>
        <DefTableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <DefTableCell key={cell.id} sx={{}}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </DefTableCell>
              ))}
            </TableRow>
          ))}
        </DefTableBody>
        <TableFooter>
          {table.getFooterGroups().map((footerGroup) => (
            <TableRow key={footerGroup.id}>
              {footerGroup.headers.map((header) => (
                <DefTableCell key={header.id} sx={{}}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.footer,
                        header.getContext()
                      )}
                </DefTableCell>
              ))}
            </TableRow>
          ))}
        </TableFooter>
      </Table>
    </TableContainer>
  );
}

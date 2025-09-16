/* eslint-disable no-mixed-spaces-and-tabs */
import React, { useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Select,
  FormLabel,
  MenuItem,
  TableFooter,
  useTheme,
} from "@mui/material";
import { Empty } from "antd";
import MuiTable from "@mui/material/Table";
import TableRow from "@mui/material/TableRow";
import Skeleton from "@mui/material/Skeleton";
import TableCell from "@mui/material/TableCell";
import styled from "@mui/material/styles/styled";
import MuiTableHead from "@mui/material/TableHead";
import MuiTableBody from "@mui/material/TableBody";
import MuiTableContainer from "@mui/material/TableContainer";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";

import {
  flexRender,
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
} from "@tanstack/react-table";

import Range from "utils/Range";
import { DefTableCell } from "./TanstackTable";

const TableContainer = styled(MuiTableContainer)(() => ({
  overflowX: "auto",
}));

const GlobalTable = styled(MuiTable)(() => ({
  // head customization

  "& .MuiTableHead-root": {
    "& .MuiTableCell-root ": {
      fontSize: "14px",
      fontWeight: "600",
      borderBottom: "",
      padding: "9px 10px",
      textAlign: "start",
    },
  },

  "& .MuiTableFooter-root": {
    "& .MuiTableCell-root ": {
      fontSize: "14px",
      fontWeight: "400",
      padding: "9px 10px",
      textAlign: "center",
      fontFamily: "'Roboto', sans-serif",
      // width: "100%",
    },
  },

  "& .MuiTableCell-root MuiTableCell-body": {
    borderBottom: "none",
  },
  // body customization
  "& .MuiTableBody-root": {
    "& .MuiTableRow-root[aria-expanded]": {
      "& .MuiTableCell-root": {
        border: "none",
        margin: 0,
        padding: 0,
      },
    },
    '& .MuiTableRow-root[aria-expanded="true"]': {},
  },
}));

const TableHead = styled(MuiTableHead)(() => ({
  fontWeight: 600,

  "& .MuiTableCell-root": {
    fontFamily: "'Roboto', sans-serif",
    borderRight: "1px solid #f5f5f5",
  },
}));

const TableBody = styled(MuiTableBody)(() => ({
  "& .MuiTableCell-root": {
    textAlign: "center",
    padding: "6px 10px",
    fontSize: "14px",
    borderRight: "1px solid #f5f5f5",
  },
}));

const TableFoot = styled(TableFooter)(({ theme }) => ({
  backgroundColor: theme.palette.secondary[100],
  "& .MuiTableCell-root": {
    textAlign: "center",
    fontFamily: "'Roboto', sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    padding: "1px 1px",
    width: "5000px",
    // WidthFull,
  },
}));

type TableData = {
  data: any;
  columns: any;
  isLoading?: boolean;
  pagination?: any;
  setPagination?: any;
  next?: boolean;
  prev?: boolean;
  pageCount?: number;
  pageSize?: number;
  setPageSize?: any;
  isFooter?: boolean;
  showPagination?: boolean;
};

export const ReactTable = ({
  data,
  columns,
  isLoading,
  pagination,
  setPagination,
  next,
  prev,
  pageCount,
  pageSize,
  setPageSize,
  isFooter,
  showPagination = true,
}: TableData) => {
  const theme = useTheme();

  const columnsCount = columns?.length;
  const [sorting, setSorting] = useState([]);

  const table = useReactTable({
    data: data,
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    manualPagination: true,
    onSortingChange: setSorting,
    state: {
      sorting,
      pagination,
    },
    debugTable: true,
  });

  const handleLastPage = () => {
    table.setPageIndex(pageCount - 1);
  };

  const renderTableBody = () => {
    if (isLoading) {
      return <TableBodySkeleton columnCount={columnsCount} rowCount={10} />;
    }

    if (data?.length <= 0)
      return (
        <TableRow>
          <TableCell colSpan={columnsCount}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Empty description="No Data Available" />
            </Box>
          </TableCell>
        </TableRow>
      );

    return table?.getRowModel()?.rows?.map((row) => {
      return (
        <TableRow key={row.id}>
          {row.getVisibleCells().map((cell) => {
            return (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            );
          })}
        </TableRow>
      );
    });
  };

  return (
    <React.Fragment>
      <TableContainer>
        <GlobalTable>
          <TableHead>
            {table?.getHeaderGroups()?.map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableCell key={header.id} colSpan={header.colSpan}>
                      {header.isPlaceholder ? null : (
                        <div
                          {...{
                            className: header.column.getCanSort()
                              ? "cursor-pointer select-none flex items-start justify-start gap-1"
                              : "",
                            // onClick: header.column.getToggleSortingHandler(),
                          }}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </div>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableHead>

          <TableBody>{renderTableBody()}</TableBody>

          {isFooter && (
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
          )}
        </GlobalTable>
      </TableContainer>
      {(data && data.length > 0 && showPagination) || next || prev ? (
        <Box
          sx={{
            display: "flex",
            width: { xs: "100%", lg: "100%" },
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: theme.palette.grey[200],
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "row" }}>
            <IconButton
              className="border rounded p-1"
              onClick={() => table.firstPage()}
              disabled={prev}
            >
              <KeyboardDoubleArrowLeftIcon />
            </IconButton>
            <IconButton
              className="border rounded p-1"
              onClick={() => table.previousPage()}
              disabled={prev}
            >
              <KeyboardArrowLeftIcon />
            </IconButton>

            <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                gap: 1,
                alignItems: "center",
                mt: 0,
              }}
            >
              {setPageSize && (
                <select
                  style={{
                    padding: "5px",
                    borderRadius: "5px",
                    border: "1px solid #ccc",
                    fontFamily: "inherit",
                    fontSize: "inherit",
                  }}
                  value={pageSize || table.getState().pagination.pageSize}
                  onChange={(event) => {
                    if (setPageSize) {
                      setPageSize(Number(event.target.value));
                    }
                    table.setPageSize(Number(event.target.value));
                  }}
                >
                  {[10, 25, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      Show {size}
                    </option>
                  ))}
                </select>
              )}

              <Typography>Page </Typography>

              {isLoading ? (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Typography sx={{ fontWeight: 600, mr: 1 }}>
                    {table.getState().pagination.pageIndex + 1}
                  </Typography>
                  <Skeleton
                    animation="pulse"
                    variant="rectangular"
                    width={30}
                    height={20}
                  />
                </Box>
              ) : (
                <Typography sx={{ fontWeight: 600 }}>
                  {table.getState().pagination.pageIndex + 1} of {pageCount}
                </Typography>
              )}
            </Box>

            <IconButton
              className="border rounded p-1"
              onClick={() => table.nextPage()}
              disabled={next}
            >
              <KeyboardArrowRightIcon />
            </IconButton>
            <IconButton
              className="border rounded p-1"
              onClick={handleLastPage}
              disabled={next}
            >
              <KeyboardDoubleArrowRightIcon />
            </IconButton>
          </Box>
        </Box>
      ) : null}
    </React.Fragment>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export default React.memo(ReactTable);

const TableBodySkeleton = ({ rowCount, columnCount }) => {
  const rows = Range({ start: 1, end: rowCount });
  const columns = Range({ start: 1, end: columnCount });

  return (
    <>
      {rows.map((row) => (
        <TableRow key={row}>
          {columns.map((column) => (
            <TableCell key={column}>
              {/* {!skipColumns?.includes(key + 1) && ( */}
              <Box
                sx={{
                  height: "28px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Skeleton
                  animation="pulse"
                  variant="rectangular"
                  width={"100%"}
                  height="25"
                />
              </Box>
              {/* )} */}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
};

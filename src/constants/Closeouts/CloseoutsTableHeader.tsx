import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

export interface CloseoutsListTable {
  id: number;
  date: string;
  symbol: string;
  units: number;
  entry_by: string;
  approved_by: string;
  transaction_type: string;
  price: number;
  total_amount: number;
}

export const CloseoutsListTableEntryHeader: ColumnDef<CloseoutsListTable>[] = [
  {
    header: "Date",
    accessorKey: "date",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data.row.original.date || "-"}
        </Typography>
      );
    },
  },

  {
    header: "Symbol",
    accessorKey: "symbol",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            width: "100px",
          }}
        >
          {data.row.original.symbol || "-"}
        </Typography>
      );
    },
  },

  {
    header: "Transaction Type",
    accessorKey: "transaction_type",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            width: "100px",
          }}
        >
          {data.row.original.transaction_type || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Price",
    accessorKey: "price",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            width: "100px",
          }}
        >
          {data.row.original.price || "-"}
        </Typography>
      );
    },
  },

  {
    header: "Units",
    accessorKey: "units",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            display: "flex",
            justifyContent: "flex-end",
            width: "30px",
          }}
        >
          {Number(data.row.original.units).toLocaleString() || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Total Amount",
    accessorKey: "total_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            width: "100px",
          }}
        >
          {data.row.original.total_amount || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Entry By",
    accessorKey: "entry_by",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data.row.original.entry_by || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Approved By",
    accessorKey: "approved_by",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data.row.original.approved_by || "-"}
        </Typography>
      );
    },
  },
];

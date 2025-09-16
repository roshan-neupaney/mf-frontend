import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

export interface WalletAccountTableData {
  id: number;
  created_at: string;
  updated_at: string;
  entered_by: string;
  authorized_by: string;
  payment_method: string;
  merchant_id: string;
  wallet_number: string;
  effective_date: string;
  ledger: number;
}

export const WalletAccountTableHeader: ColumnDef<WalletAccountTableData>[] = [
  {
    header: "S.N.",
    cell: ({ row }) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {row.index + 1}
        </Typography>
      );
    },
  },
  {
    header: "Vendor",
    accessorKey: "payment_method",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.original.payment_method?.split("_").join(" ")}
        </Typography>
      );
    },
  },
  {
    header: "Merchant ID",
    accessorKey: "merchant_id",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.original.merchant_id !== ""
            ? data.row.original.merchant_id
            : "-"}
        </Typography>
      );
    },
  },
  {
    header: "Account Number",
    accessorKey: "wallet_number",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.original.wallet_number}
        </Typography>
      );
    },
  },
  {
    header: "Entered By",
    accessorKey: "entered_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textTransform: "capitalize",
          }}
        >
          {data.row.original?.entered_by || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Approved By",
    accessorKey: "authorized_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textTransform: "capitalize",
          }}
        >
          {data.row.original?.authorized_by || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Effective Date",
    accessorKey: "effective_date",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400 }}
        >
          {data.row.original.effective_date.split("T")[0]}
        </Typography>
      );
    },
  },
];

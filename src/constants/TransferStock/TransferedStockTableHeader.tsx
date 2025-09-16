/* eslint-disable react-hooks/rules-of-hooks */
import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import { UnlistedShareData } from "./TransferStockTableHeader";

interface TransferedStockTableHeaderProps extends UnlistedShareData {
  transfer_date: string;
}

export const TransferedStockTableHeader: ColumnDef<TransferedStockTableHeaderProps>[] =
  [
    {
      header: "SN",
      accessorKey: "sn",
      cell: ({ row }) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {row?.index + 1}
          </Typography>
        );
      },
    },
    {
      header: "Transfer Date",
      accessorKey: "transfer_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data?.row?.original?.transfer_date.split("T")[0] || "-"}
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
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data?.row?.original?.symbol || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Sector",
      accessorKey: "sector",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data?.row?.original?.sector || "N/A"}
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
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data?.row?.original?.applied_units || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Purchase Price",
      accessorKey: "purchase_price",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "85px",
            }}
          >
            {data?.row?.original?.purchase_price.toLocaleString() || "N/A"}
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
              textAlign: "right",
              width: "75px",
            }}
          >
            {data?.row?.original?.total_amount.toLocaleString() || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Share Type",
      accessorKey: "share_type",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              textTransform: "uppercase",
            }}
          >
            {data?.row?.original?.bonus_type || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Allotment Date",
      accessorKey: "alloted_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data?.row?.original?.alloted_date?.split("T")[0] || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Transferred By",
      accessorKey: "created_by",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.created_by?.full_name || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Approved By",
      accessorKey: "updated_by",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.updated_by?.full_name || "N/A"}
          </Typography>
        );
      },
    },
  ];

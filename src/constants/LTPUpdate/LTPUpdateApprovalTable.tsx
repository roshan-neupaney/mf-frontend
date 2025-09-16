/* eslint-disable react-hooks/rules-of-hooks */
import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

type LTPUpdateApproval = {
  id: number;
  value: string;
  business_date: string;
  created_at: string;
  updated_at: string;
  created_by: {
    id: number;
    username: string;
    full_name: string;
  };
  updated_by: {
    id: number;
    username: string;
    full_name: string;
  };
  symbol: string;
};

export const LTPApprovalTableEntryHeader: ColumnDef<LTPUpdateApproval>[] = [
  {
    header: "SN",
    accessorKey: "sn",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400" }}>
          {data.row.index + 1}
        </Typography>
      );
    },
  },
  {
    header: "Symbol",
    accessorKey: "symbol",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400" }}>
          {data.row.original.symbol || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Close Price",
    accessorKey: "value",
    cell: (data) => {
      return (
        <Typography
          sx={{
            textAlign: "right",
            width: "65px",
            fontSize: "14px",
            fontWeight: "600px",
          }}
        >
          {data.row.original.value || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Business Date",
    accessorKey: "business_date",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400" }}>
          {data.row.original.business_date || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Created Date",
    accessorKey: "created_at",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400" }}>
          {data.row.original.created_at.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Approved Date",
    accessorKey: "updated_at",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400" }}>
          {data.row.original.updated_at.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Entry By",
    accessorKey: "created_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            textTransform: "capitalize",
          }}
        >
          {data?.row?.original?.created_by?.full_name || "-"}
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
            fontWeight: 400,
            textAlign: "center",
            textTransform: "capitalize",
          }}
        >
          {data?.row?.original?.updated_by?.full_name || "-"}
        </Typography>
      );
    },
  },
];

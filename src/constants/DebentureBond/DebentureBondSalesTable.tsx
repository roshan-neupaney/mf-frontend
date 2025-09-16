import React from "react";
import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

export interface DebentureSettlementTableListHeaders {
  txn_type: string;
  txn_date: string;
  broker_name: string;
  authorized_by: string;
  entered_by: string;
  bond_and_debenture: string;
  bond_name: string;
  txn_price: string;
  txn_units: string;
  holding_days: string;
  total_amt: string;
  remaining_units: string;
  base_amt: string;
  broker_charge: string;
  sebon_charge: string;
  dp_charge: string;
  cgt_pct: string;
  cgt_amt: string;
}

export const DebentureSettlementTableList: ColumnDef<DebentureSettlementTableListHeaders>[] =
  [
    {
      header: "SN",
      accessorKey: "sn",
      cell: ({ row }) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {row.index + 1}
          </Typography>
        );
      },
    },
    {
      header: "Bond Name",
      accessorKey: "bond_name",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data.row.original.bond_name || "N/A"}
          </Typography>
        );
      },
    },
     {
      header: "Transaction Type",
      accessorKey: "txn_type",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textTransform: "capitalize",
            }}
          >
            {data.row.original?.txn_type || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Transaction Date",
      accessorKey: "txn_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data.row.original.txn_date
              ? (data.row.original.txn_date).split("T")[0]
              : "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Broker Name",
      accessorKey: "broker_name",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data.row.original?.broker_name || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Units",
      accessorKey: "txn_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
            }}
          >
            {Number(data.row.original.txn_units || "N/A").toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Rate",
      accessorKey: "txn_price",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              width: "80%",
            }}
          >
            {Number(data.row.original.txn_price || "N/A").toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Amount",
      accessorKey: "base_amt",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              width: "80%",
            }}
          >
            {Number(data.row.original.base_amt || "N/A").toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Broker Charge",
      accessorKey: "broker_charge",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              width: { md: "38px", lg: "58px" },
            }}
          >
            {Number(data.row.original.broker_charge || "N/A").toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Sebon Charge",
      accessorKey: "sebon_charge",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              // width: { md: "75%", lg: "50%", xl: "40%" },
              width: "78px",
            }}
          >
            {Number(data.row.original.sebon_charge || "N/A").toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "DP Charge",
      accessorKey: "dp_charge",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              // width: { md: "75%", lg: "50%", xl: "40%" },
              width: "60px",
            }}
          >
            {Number(data.row.original.dp_charge || "N/A").toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "CGT %",
      accessorKey: "cgt_pct",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              // width: { md: "75%", lg: "50%", xl: "40%" },
              width: "35px",
            }}
          >
            {(data.row.original.cgt_pct ?? "-").toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "CGT Amount",
      accessorKey: "cgt_amt",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              // width: { md: "75%", lg: "50%", xl: "40%" },
              width: "70px",
            }}
          >
            {(data.row.original.cgt_amt ?? "-").toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Total Amount",
      accessorKey: "total_amt",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              width: { md: "100%", lg: "100%", xl: "80%" },
            }}
          >
            {Number(data.row.original.total_amt).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
    },
    {
      header: "Entry By",
      accessorKey: "entered_by",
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
            {data?.row?.original?.entered_by || "-"}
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
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.authorized_by || "-"}
          </Typography>
        );
      },
    },
  ];

/* eslint-disable react-hooks/rules-of-hooks */
import { useState } from "react";
import { colorTokens } from "../../theme";
import { Typography, Box } from "@mui/material";
import { Visibility } from "@mui/icons-material";
import { ColumnDef } from "@tanstack/react-table";
import ViewModal from "components/Modal/ViewModal";

export interface InterestCollectionTableHeaders {
  id: number;
  interest_name: string;
  deposit_amount: string;
  interest_rate: string;
  interest_paid_amount: string;
  interest_type: string;
  status: boolean;
  created_at: string;
  updated_at: string;
  fix_deposit: number | null;
  debentures: number | null;
  bank_id: number;
  interval: string;
  maturity_date: string;
  accrued_interest: number;
  adjusted_amount: string;
  entered_by: string;
  authorized_by: string;
  interest_collected_date: string;
}

export const InterestCollectionTableList: ColumnDef<InterestCollectionTableHeaders>[] =
  [
    {
      header: "SN",
      accessorKey: "sn",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data.row.index + 1}
          </Typography>
        );
      },
    },
    {
      header: "Name",
      accessorKey: "interest_name",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original.interest_name}
          </Typography>
        );
      },
    },
    {
      header: "Deposit Amount",
      accessorKey: "deposit_amount",
      cell: (data) => {
        const CallAccount = data.row.original.interest_type;
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "60%",
            }}
          >
            {CallAccount === "call_account"
              ? "-"
              : Number(data.row.original.deposit_amount)?.toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Interest Rate",
      accessorKey: "interest_rate",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              width: "80%",
            }}
          >
            {data.row.original.interest_rate}
          </Typography>
        );
      },
    },
    {
      header: "Interest Accrued",
      accessorKey: "accrued_interest",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              width: "60%",
            }}
          >
            {Number(data.row.original.accrued_interest)?.toLocaleString() ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Interest Received",
      accessorKey: "adjusted_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              width: "60%",
            }}
          >
            {Number(data.row.original.adjusted_amount)?.toLocaleString() ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Interest Frequency",
      accessorKey: "interval",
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
            {data.row.original.interval ?? "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Maturity Date",
      accessorKey: "maturity_date",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original.maturity_date}
          </Typography>
        );
      },
    },
    {
      header: "Collected Date",
      accessorKey: "interest_collected_date",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original.interest_collected_date?.split("T")[0]}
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
    {
      header: "Actions",
      accessorKey: "actions",
      cell: (data) => {
        const [open, setOpen] = useState<boolean>(false);
        const handleView = () => {
          setOpen(true);
        };

        const modalData: Record<string, string> = {
          ID: data.row.original.id?.toString() || "N/A",
          Name: data.row.original.interest_name || "N/A",
          "Deposit Amount": data.row.original.deposit_amount
            ? Number(data.row.original.deposit_amount)?.toLocaleString()
            : "N/A",
          "Interest Rate": data.row.original.interest_rate?.toString() || "N/A",
          "Accrued Interest":
            data.row.original.accrued_interest?.toLocaleString() || "N/A",
          "Interest Received": data.row.original.adjusted_amount
            ? Number(data.row.original.adjusted_amount).toLocaleString()
            : "N/A",
          "Interest Frequency": data.row.original.interval ?? "N/A",
          "Interest Type": data.row.original.interest_type ?? "N/A",
          "Maturity Date": data.row.original.maturity_date || "N/A",
          "Interest Collected Date":
            data.row.original.interest_collected_date?.split("T")[0] || "N/A",
        };

        return (
          <>
            <Box>
              <ViewModal open={open} setOpen={setOpen} data={modalData} />
              <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
                <Box
                  onClick={handleView}
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 0.6,
                    color: colorTokens.mainColor[600],
                    "&:hover": {
                      textDecoration: "underline",
                      cursor: "pointer",
                    },
                  }}
                >
                  <Visibility sx={{ fontSize: "14px", fontWeight: 400 }} />
                  <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                    View
                  </Typography>
                </Box>
              </Box>
            </Box>
          </>
        );
      },
    },
  ];

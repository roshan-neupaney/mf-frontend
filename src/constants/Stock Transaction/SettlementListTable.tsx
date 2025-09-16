/* eslint-disable react-hooks/rules-of-hooks */
import { useState } from "react";
import { Typography, Box } from "@mui/material";
import { Visibility } from "@mui/icons-material";
import { ColumnDef } from "@tanstack/react-table";

// import Auth from "utils/Auth";
import { colorTokens } from "../../theme";
import ViewModal from "components/Modal/ViewModal";
import SuccessBar from "components/Snackbar/SuccessBar";
// import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";

export interface StockTransactionSettlementList {
  id: number;
  stock_transaction: string;
  txn_type: string;
  transaction_date: string;
  settlement_date: string;
  txn_charge: string;
  payment_id: string;
  is_approved: boolean;
  is_rejected: boolean;
  is_settled: boolean;
  created_at: string;
  updated_at: string;
  bank_account: string;
  authorized_by: string;
  entered_by: string;
  effective_rate: number;
  capital_gain_tax: number;
  broker_charge: number;
  txn_id: string;
  units: number;
  txn_amount: number;
  sebon_charge: number;
}

export const SettlementListTableEntryHeader: ColumnDef<StockTransactionSettlementList>[] =
  [
    {
      header: "SN",
      accessorKey: "id",
      cell: ({ row }) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {row.index + 1}
          </Typography>
        );
      },
    },
    {
      header: "Settlement Date",
      accessorKey: "settlement_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
            }}
          >
            {data.row.original.settlement_date.split("T")[0] ?? "-"}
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
              fontWeight: "400px",
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data.row.original.txn_type || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Symbol",
      accessorKey: "stock_transaction",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data.row.original.stock_transaction || "N/A"}
          </Typography>
        );
      },
    },
    // {
    //   header: "Payment ID",
    //   accessorKey: "payment_id",
    //   cell: (data) => {
    //     return (
    //       <Typography
    //         sx={{
    //           fontSize: "14px",
    //           fontWeight: "400px",
    //           width: "100px",
    //         }}
    //       >
    //         {data.row.original.payment_id || "N/A"}
    //       </Typography>
    //     );
    //   },
    // },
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
            {Number(data.row.original.units)?.toLocaleString() || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "WACC Rate",
      accessorKey: "effective_rate",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              display: "flex",
              justifyContent: "flex-end",
              width: "60px",
              // mx: 2,
            }}
          >
            {data.row.original.effective_rate
              ? data.row.original.effective_rate?.toLocaleString(undefined, {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 4,
                })
              : 0}
          </Typography>
        );
      },
    },
    {
      header: "Total Amount",
      accessorKey: "txn_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              display: "flex",
              justifyContent: "flex-end",
              width: "75px",
            }}
          >
            {Number(data.row.original.txn_amount)?.toLocaleString() || "N/A"}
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
      header: "Actions",
      accessorKey: "actions",
      cell: (data) => {
        const [successBarOpen, setSuccessBarOpen] = useState(false);
        const [open, setOpen] = useState(false);
        // const BASE_URL = import.meta.env.VITE_BASE_URL;
        const handleView = () => {
          setOpen(true);
        };

         const nepaliTime = new Date(
        data.row.original.updated_at
      )?.toLocaleTimeString("ne-NP", {
        timeZone: "Asia/Kathmandu",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });

        // const handleReceipt = () => {
        //   const anchor = document.createElement("a");
        //   document.body.appendChild(anchor);
        //   const file = `${BASE_URL}/sip-up/api/v1/sip/generate-report-file/${data.row.original.id}/`;

        //   const headers = new Headers();
        //   headers.append("Authorization", `Bearer ${Auth.getAccessToken()}`);

        //   fetch(file, { headers })
        //     .then((response) => {
        //       return response.blob();
        //     })
        //     .then((blobby) => {
        //       const objectUrl = window.URL.createObjectURL(blobby);

        //       anchor.target = "_blank";
        //       anchor.href = objectUrl;
        //       anchor.download = `Settlement_${
        //         data?.row?.original?.stock_transaction
        //       }(${data?.row?.original?.settlement_date.split("T")[0]}).pdf`;
        //       anchor.click();

        //       window.URL.revokeObjectURL(objectUrl);
        //     })
        //     .then(() => setSuccessBarOpen(true));
        // };

        const modalData: Record<string, string> = {
          "Stock Symbol": data.row.original.stock_transaction,
          "Transaction Type":
            data.row.original.txn_type === "purchase"
              ? "Purchase"
              : data.row.original.txn_type === "sell"
              ? "Sell"
              : data.row.original.txn_type || "N/A",

          "Bank Account": data.row.original.bank_account || "N/A",
          "Payment ID": data.row.original.payment_id || "N/A",
          "Transaction Amount":
            data.row.original.txn_amount?.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }) || "N/A",
          "WACC Rate":
            data.row.original.effective_rate?.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }) || "N/A",
          "Broker Charge": data.row.original.broker_charge?.toLocaleString(),
          "SEBON Charge": data.row.original.sebon_charge?.toLocaleString(),
          CGT: data.row.original.capital_gain_tax?.toLocaleString(),
          "Is Settled": data.row.original.is_settled ? "Yes" : "No",
          "Settlement Date":
            data.row.original.updated_at?.split("T")[0] || "N/A",
          "Settlement Time": nepaliTime || "N/A",
        };

        return (
          <>
            <Box>
              <ViewModal open={open} setOpen={setOpen} data={modalData} />
              <Box sx={{ display: "flex", justifyContent: "center", gap: 2 }}>
                <SuccessBar
                  snackbarOpen={successBarOpen}
                  setSnackbarOpen={setSuccessBarOpen}
                  message="Downloaded Successfully"
                />
                <Box
                  onClick={handleView}
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 0.6,
                    color: colorTokens.mainColor[600],
                    "&:hover": {
                      cursor: "pointer",
                    },
                  }}
                >
                  <Visibility sx={{ fontSize: "14px", fontWeight: 400 }} />
                  <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                    View
                  </Typography>
                </Box>
                {/* <Box
                  onClick={handleReceipt}
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    gap: 0.5,
                    alignItems: "center",
                    color: colorTokens.mainColor[1100],
                    "&:hover": {
                      textDecoration: "underline",
                      cursor: "pointer",
                    },
                  }}
                >
                  <AssignmentOutlinedIcon
                    sx={{ fontSize: "14px", fontWeight: 400 }}
                  />
                  <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                    Document
                  </Typography>
                </Box> */}
              </Box>
            </Box>
          </>
        );
      },
    },
  ];

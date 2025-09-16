/* eslint-disable react-hooks/rules-of-hooks */
import { useState } from "react";
import axios from "axios";
import { ColumnDef } from "@tanstack/react-table";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import DownloadIcon from "@mui/icons-material/Download";
import { Box, Typography, useTheme } from "@mui/material";

export interface FeesAndCommissionTableHeaders {
  id: number;
  fee_from: string;
  fee_till: string;
  gross_nav: string;
  fund_management_fee: string;
  depository_fee: string;
  fund_supervisor_fee: string;
  fees_report_filename: string;
  day_close_date: string;
  total_fees: number;
  created_by: string;
  updated_by: string;
  created_date: string;
}

export const FeesAndCommissionListTableList: ColumnDef<FeesAndCommissionTableHeaders>[] =
  [
    {
      header: "Date Range",
      accessorKey: "date_range",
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
            {data.row.original.fee_from.split("T")[0]} -{" "}
            {data.row.original.fee_till.split("T")[0]}
          </Typography>
        );
      },
    },

    {
      header: "Gross NAV",
      accessorKey: "gross_nav",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "80%",
            }}
          >
            {Number(data.row.original.gross_nav).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "FM Fee",
      accessorKey: "fund_management_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "80%",
            }}
          >
            {Number(data.row.original.fund_management_fee).toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Depository Fee",
      accessorKey: "depository_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "80%",
            }}
          >
            {data.row.original.depository_fee}
          </Typography>
        );
      },
    },

    {
      header: "Supervisor Fee",
      accessorKey: "fund_supervisor_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "80%",
            }}
          >
            {Number(data.row.original.fund_supervisor_fee).toLocaleString() ??
              "-"}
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
            {data?.row?.original?.created_by || "-"}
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
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.updated_by || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Total Fee",
      accessorKey: "total_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "80%",
            }}
          >
            {data.row.original.total_fees?.toLocaleString() ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: () => (
        <Typography sx={{ fontSize: "16px", fontWeight: 600 }}>
          Actions
        </Typography>
      ),
      accessorKey: "actions",
      cell: (data) => {
        const theme = useTheme();
        const BASE_URL = import.meta.env.VITE_BASE_URL;
        const [errorMsgs, setErrorMsgs] = useState<string>("");
        const [errorsbarOpen, setErrorbarOpen] = useState<boolean>(false);
        const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);

        const handleFeesReport = async () => {
          try {
            const anchor = document.createElement("a");
            const file = `${BASE_URL}/accounting/api/v1/accounting/fees-excel-download/${data.row.original.fees_report_filename}/`;
            const headers = new Headers();
            headers.append(
              "Authorization",
              `Bearer ${localStorage.getItem("access_token")}`
            );
            const response = await fetch(file, { headers });
            if (!response.ok) {
              throw new Error("Failed to fetch the file");
            }
            const blob = await response.blob();
            const objectUrl = window.URL.createObjectURL(blob);
            anchor.href = objectUrl;
            const closingDate =
              data?.row?.original?.day_close_date.split("T")[0];
            anchor.download = `Report ${closingDate}.xlsx`;
            anchor.click();
            window.URL.revokeObjectURL(objectUrl);
            setSuccessBarOpen(true);
          } catch (error) {
            if (axios.isAxiosError(error) && error.response.status === 403) {
              const blobError = error.response.data;
              const text = await blobError.text();
              const errorMessage = JSON.parse(text);
              setErrorMsgs(
                errorMessage.message && errorMessage.service
                  ? `You don't have permission to access ${errorMessage.service}`
                  : "You don't have permission to access this Service/Action"
              );
            }
            setErrorbarOpen(true);
          }
        };

        return (
          <>
            <Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  gap: 1.5,
                  justifyContent: "center",
                }}
              >
        
                {data.row.original.fees_report_filename !== null ? (
                  <Box
                    onClick={handleFeesReport}
                    sx={{
                      display: "flex",
                      gap: 0.5,
                      alignItems: "center",
                      color: theme.palette.primary.pureColor,
                      "&:hover": {
                        textDecoration: "underline",
                        cursor: "pointer",
                      },
                    }}
                  >
                    <DownloadIcon sx={{ fontSize: "14px", fontWeight: 400 }} />
                    <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
                      Report
                    </Typography>
                  </Box>
                ) : (
                  "-"
                )}
                <SuccessBar
                  snackbarOpen={successBarOpen}
                  setSnackbarOpen={setSuccessBarOpen}
                  message="Report Downloaded Successfully"
                />
                <ErrorBar
                  snackbarOpen={errorsbarOpen}
                  message={errorMsgs}
                  setSnackbarOpen={setErrorbarOpen}
                />
              </Box>
            </Box>
          </>
        );
      },
    },
  ];

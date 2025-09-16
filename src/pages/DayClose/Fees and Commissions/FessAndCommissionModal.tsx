import React, { useState } from "react";
import ErrorBar from "components/Snackbar/ErrorBar";
import DownloadIcon from "@mui/icons-material/Download";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import { Modal, Typography, Box, Button, Paper, useTheme } from "@mui/material";

interface FeeSummaryProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  data: {
    gross_nav: number;
    fund_supervisor_fee: number;
    fund_management_fee: number;
    depository_fee: number;
    total_fees: number;
    fee_from: string;
    fee_till: string;
    fees_report_filename: string | null;
  };
}

const FeesSummaryModal: React.FC<FeeSummaryProps> = ({
  open,
  onClose,
  onConfirm,
  data,
}) => {
  const theme = useTheme();
  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [errorsbarOpen, setErrorbarOpen] = useState<boolean>(false);

  const handleFeesReport = async () => {
    try {
      const anchor = document.createElement("a");
      const file = `${BASE_URL}/accounting/api/v1/accounting/fees-excel-download/${data.fees_report_filename}/`;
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
      const closingDate = data?.fee_from.split("T")[0];
      anchor.download = `Report ${closingDate}.xlsx`;
      anchor.click();
      window.URL.revokeObjectURL(objectUrl);
    } catch (error) {
      setErrorbarOpen(true);
      setErrorMsgs("Error downloading the file");
    }
  };

  if (!data) {
    return null;
  }

  return (
    <>
      <ErrorBar
        snackbarOpen={errorsbarOpen}
        setSnackbarOpen={setErrorbarOpen}
        message={errorMsgs}
      />
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="fees-summary-modal"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Paper
          sx={{
            maxWidth: "400px",
            width: "100%",
            mx: 2,
            borderRadius: "16px",
            p: 3,
            outline: "none",
          }}
        >
          <HeaderDesc title="Fees and Charges Summary" />

          <Typography
            sx={{
              mb: 3,
              mt: 1.5,
              color: theme.palette.secondary.main,
              fontWeight: 500,
            }}
          >
            {data?.fee_from?.split("T")[0]} - {data?.fee_till?.split("T")[0]}
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid #eee",
                pb: 1,
              }}
            >
              <Typography color="text.secondary">Gross NAV</Typography>
              <Typography>
                {Number(data?.gross_nav).toLocaleString() || "-"}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid #eee",
                pb: 1,
              }}
            >
              <Typography color="text.secondary">Supervisor Fee</Typography>
              <Typography>
                {Number(data?.fund_supervisor_fee).toLocaleString() || "-"}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid #eee",
                pb: 1,
              }}
            >
              <Typography color="text.secondary">
                Fund Management Fee
              </Typography>
              <Typography>
                {Number(data?.fund_management_fee).toLocaleString() || "-"}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                borderBottom: "1px solid #eee",
                pb: 1,
              }}
            >
              <Typography color="text.secondary">Depository Fee</Typography>
              <Typography>
                {Number(data?.depository_fee).toLocaleString() || "-"}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                pt: 1,
              }}
            >
              <Typography fontWeight={500}>Total Fee</Typography>
              <Typography fontWeight={500}>
                {data?.total_fees
                  ? Number(data.total_fees).toLocaleString()
                  : "-"}
              </Typography>
            </Box>
          </Box>

          {data?.fees_report_filename ? (
            <Box
              sx={{
                mt: 3,
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
                color: theme.palette.secondary.main,
                "&:hover": {
                  opacity: 0.8,
                },
              }}
              onClick={handleFeesReport}
            >
              <DownloadIcon sx={{ fontSize: 20 }} />
              <Typography sx={{ fontSize: "16px", fontWeight: 500 }}>
                Download Report
              </Typography>
            </Box>
          ) : (
            <Typography sx={{ mt: 3, fontSize: "14px", color: "gray" }}>
              No report available
            </Typography>
          )}

          <Box
            sx={{
              mt: 4,
              display: "flex",
              gap: 3,
              justifyContent: "flex-end",
            }}
          >
            <Button
              variant="outlined"
              onClick={onClose}
              sx={{
                width: "fit-content",
                borderRadius: "100px",
                padding: "6px 24px",
                fontSize: "14px",
                fontWeight: 600,
                lineHeight: "20px",
              }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={onConfirm}
              sx={{
                width: "fit-content",
                borderRadius: "100px",
                padding: "6px 24px",
                fontSize: "14px",
                fontWeight: 600,
                lineHeight: "20px",
                backgroundColor: theme.palette.secondary.main,
                "&:hover": {
                  bgcolor: theme.palette.primary.main,
                },
                "&:disabled": {
                  backgroundColor: theme.palette.primary.darkColor,
                },
              }}
            >
              Confirm
            </Button>
          </Box>
        </Paper>
      </Modal>
    </>
  );
};

export default FeesSummaryModal;

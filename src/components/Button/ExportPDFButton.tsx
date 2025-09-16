import React, { useState } from "react";
import axios from "axios";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import { Button, CircularProgress, useTheme } from "@mui/material";

import ErrorBar from "components/Snackbar/ErrorBar";
import { axiosInstance } from "config/axiosInstance";
import SuccessBar from "components/Snackbar/SuccessBar";

export interface ExportButtonProps {
  baseURL?: string;
  title?: string;
}

const ExportButton: React.FC<ExportButtonProps> = ({
  baseURL,
  title = "Export",
}) => {
  const theme = useTheme();
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isPending, setIsPending] = useState<boolean>(false);
  const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);

  const handleExport = async () => {
    try {
      setIsPending(true);
      const response = await axiosInstance.get(baseURL, {
        responseType: "blob",
      });

      setIsPending(false);

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const contentDisposition = response.headers["content-disposition"];
      const matchedFileName = contentDisposition?.match(/filename="?(.+)"?/);
      // const fileName = matchedFileName?.[1];
      // const link = document.createElement("a");
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");

      // link.href = url;
      // link.setAttribute("download", fileName);
      // document.body.appendChild(link);
      // link.click();
      // document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setSuccessBarOpen(true);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response.status === 403) {
        const blobError = error.response.data;
        const text = await blobError.text();
        const errorMessage = JSON.parse(text);
        setErrorMsg(
          errorMessage.message && errorMessage.service
            ? `You don't have permission to access ${errorMessage.service}`
            : "You don't have permission to access this Service/Action"
        );
      }
      setSnackbarErrorOpen(true);
    }
  };

  return (
    <>
      <SuccessBar
        snackbarOpen={successBarOpen}
        setSnackbarOpen={setSuccessBarOpen}
        message="File Exported Successfully"
      />
      <ErrorBar
        snackbarOpen={snackbarErrorOpen}
        setSnackbarOpen={setSnackbarErrorOpen}
        message={errorMsg}
      />

      <Button
        variant="outlined"
        onClick={handleExport}
        startIcon={<ExitToAppIcon />}
        disabled={isPending}
        sx={{
          width: "fit-content",
          borderRadius: "100px",
          padding: "6px 24px",
          fontSize: "14px",
          fontWeight: 600,
          lineHeight: "20px",
          color: theme.palette.primary.main,
          borderColor: theme.palette.primary.main,
          "&:hover": {
            backgroundColor: theme.palette.primary.light,
            borderColor: theme.palette.primary.main,
          },
        }}
      >
        {title}
        {isPending && (
          <CircularProgress
            size={20}
            sx={{ ml: 1, color: theme.palette.primary.main }}
          />
        )}
      </Button>
    </>
  );
};

export default ExportButton;

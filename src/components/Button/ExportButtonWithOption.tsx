import React, { useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import {
  Button,
  CircularProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Popover,
  useTheme,
} from "@mui/material";
import { ExportButtonProps } from "./ExportButton";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";

interface ExportOptionButtonProps extends ExportButtonProps {
  format?: string;
  moduleName?: string;
  filesType?: {
    label: string;
    value: string;
  }[];
}

// const filesType = [
//   {
//     label: "CSV",
//     value: "csv",
//   },
//   {
//     label: "XLSX",
//     value: "xlsx",
//   },
//   {
//     label: "PDF",
//     value: "pdf",
//   },
// ];

const ExportButtonWithOptions: React.FC<ExportOptionButtonProps> = ({
  baseURL,
  startDate,
  endDate,
  title = "Export",
  moduleName,
  filesType,
}) => {
  const theme = useTheme();

  const [open, setOpen] = useState<boolean>(false);
  const id = open ? "simple-popover" : undefined;
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [selectedList, setSelectedList] = useState(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);

  const handleExport = async (fileFormat: string) => {
    setSelectedList(filesType.find((type) => type.value === fileFormat)?.value);
    const headers = new Headers();
    headers.append(
      "Authorization",
      `Bearer ${localStorage.getItem("access_token")}`
    );
    try {
      const response = await axios.get(
        startDate && endDate
          ? `${baseURL}?from_date=${startDate}&to_date=${endDate}&export_format=${fileFormat}`
          : `${baseURL}&export_format=${fileFormat}`,

        {
          responseType: "blob",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
        }
      );

      const contentDisposition = response.headers["content-disposition"];

      const matchedFileName = contentDisposition?.match(/filename="?(.+)"?/);
      let fileName =
        matchedFileName?.[1] ||
        `${moduleName}-${dayjs().format("YYYY-MM-DD")}.${fileFormat}`;

      const mimeTypes: Record<string, string> = {
        csv: "text/csv",
        xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        pdf: "application/pdf",
      };

      const blob = new Blob([response.data], {
        type: mimeTypes[fileFormat] || "application/octet-stream",
      });

      const url = window.URL.createObjectURL(blob);

      if (fileFormat === "pdf") {
        window.open(url, "_blank");
        fileName = fileName.replace(/\.pdf$/, ".pdf");
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      window.URL.revokeObjectURL(url);
      setSuccessBarOpen(true);
      setSelectedList(null);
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
      } else {
        setErrorMsg(
          error.response?.data?.detail
            ? error.response.data.detail
            : "An error occurred while exporting the file."
        );
      }
      setSnackbarErrorOpen(true);
    }
  };

  return (
    <React.Fragment>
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
        onClick={(e) => {
          setAnchorEl(e.currentTarget);
          setOpen(true);
        }}
        startIcon={<ExitToAppIcon />}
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
      </Button>

      {open && (
        <Popover
          id={id}
          open={open}
          anchorEl={anchorEl}
          onClose={() => setOpen(false)}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "left",
          }}
          transformOrigin={{
            vertical: "top",
            horizontal: "left",
          }}
        >
          <List sx={{ pt: 0 }}>
            {filesType.map((type, index) => (
              <ListItem disablePadding key={index}>
                <ListItemButton
                  onClick={() => handleExport(type.value)}
                  disabled={selectedList === type.value ? true : false}
                >
                  <ListItemText primary={type.label} />
                  {selectedList === type.value && (
                    <CircularProgress
                      size={20}
                      sx={{ ml: 1, color: theme.palette.secondary.main }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Popover>
      )}
    </React.Fragment>
  );
};

export default ExportButtonWithOptions;

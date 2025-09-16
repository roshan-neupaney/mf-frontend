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
  moduleName?: string;
  filesType?: {
    label: string;
    value: string;
  }[];
  baseURLs?: {
    [key: string]: string;
}}

const JournalExportButtonWithOptions: React.FC<ExportOptionButtonProps> = ({
  baseURLs = {},
  title = "Export",
  moduleName,
  filesType = [],
}) => {
  const theme = useTheme();

  const [open, setOpen] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedList, setSelectedList] = useState<string | null>(null);

  const handleExport = async (fileFormat: string) => {
    const exportURL = baseURLs[fileFormat];

    if (!exportURL) {
      setErrorMsg(`No export URL defined for ${fileFormat}`);
      setSnackbarErrorOpen(true);
      return;
    }

    setSelectedList(fileFormat);

    try {
      const response = await axios.get(exportURL, {
        responseType: "blob",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      });

      const contentDisposition = response.headers["content-disposition"];
      const matchedFileName = contentDisposition?.match(/filename="?(.+)"?/);
      const fileName =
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
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 403) {
        const blobError = error.response.data;
        const text = await blobError.text();
        const errorMessage = JSON.parse(text);
        setErrorMsg(
          errorMessage.message && errorMessage.service
            ? `You don't have permission to access ${errorMessage.service}`
            : "You don't have permission to access this Service/Action"
        );
      } else {
        setErrorMsg("Something went wrong during export");
      }
      setSnackbarErrorOpen(true);
    } finally {
      setSelectedList(null);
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

      <Popover
        id="simple-popover"
        open={open}
        anchorEl={anchorEl}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <List sx={{ pt: 0 }}>
          {filesType.map((type) => (
            <ListItem disablePadding key={type.value}>
              <ListItemButton
                onClick={() => handleExport(type.value)}
                disabled={selectedList === type.value}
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
    </>
  );
};


export default JournalExportButtonWithOptions;

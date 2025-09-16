import React, { useState, useRef } from "react";
import { Box, Typography, IconButton, useTheme, Button } from "@mui/material";
import {
  Close as CloseIcon,
  PictureAsPdf as PdfIcon,
  Description as DocIcon,
  TableChart as SpreadsheetIcon,
} from "@mui/icons-material";
import UploadIcon from "../../assets/uploadIcon.svg";

export interface UploadedFile {
  file: File;
  preview: string | null;
}

const WalletFileUpload: React.FC<{
  onUploadComplete: (file: UploadedFile) => void;
  onClose: () => void;
}> = ({ onUploadComplete }) => {
  const theme = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) return null;
    if (file.type === "application/pdf")
      return (
        <PdfIcon
          sx={{ fontSize: 50, color: theme.palette.primary.darkColor }}
        />
      );
    if (file.type.includes("spreadsheet") || file.type.includes("excel"))
      return <SpreadsheetIcon sx={{ fontSize: 50, color: "#1E88E5" }} />;
    return <DocIcon sx={{ fontSize: 50, color: "#4CAF50" }} />;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const newFile: UploadedFile = {
        file,
        preview: file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : null,
      };

      setUploadedFile(newFile);
      onUploadComplete(newFile);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const file = event.dataTransfer.files?.[0];
    if (file) {
      const droppedFile: UploadedFile = {
        file,
        preview: file.type.startsWith("image/")
          ? URL.createObjectURL(file)
          : null,
      };

      setUploadedFile(droppedFile);
      onUploadComplete(droppedFile);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
  };

  const renderViewInterface = () => {
    if (!uploadedFile) return null;

    const { file } = uploadedFile;
    const fileIcon = getFileIcon(file);

    return (
      <React.Fragment>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
            p: 2,
            bgcolor: "#f5f5f5",
            borderRadius: 2,
            boxShadow: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            {fileIcon || (
              <img
                src={uploadedFile.preview || ""}
                alt="Preview"
                style={{
                  width: 50,
                  height: 50,
                  objectFit: "cover",
                  marginRight: 16,
                }}
              />
            )}
            <Typography variant="body1" sx={{ ml: fileIcon ? 2 : 0 }}>
              {file.name}
            </Typography>
          </Box>
          <Box>
            <IconButton size="small" onClick={removeFile} color="error">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </React.Fragment>
    );
  };

  return (
    <React.Fragment>
      {!uploadedFile ? (
        <Box
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            borderStyle: "dashed",
            borderColor: "#737373",
            width: { sm: "100%", lg: "150%" },
            height: "35vh",
            borderRadius: 2,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            cursor: "pointer",
            transition: "border-color 0.3s ease",
            "&:hover": {
              borderColor: "#1E40AF",
            },
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.xls,.xlsx,image/*"
            style={{ display: "none" }}
          />
          <img
            src={UploadIcon}
            alt="Upload Icon"
            style={{
              color: "#D0D0D0",
              height: "180px",
              width: "180px",
            }}
          />
          <Typography sx={{ fontWeight: 500, mb: 1, color: "#737373" }}>
            Upload Wallet Statements
          </Typography>
          <Typography
            sx={{
              color: "#737373",
              textAlign: "center",
              width: "max-content",
              textWrap: "wrap",
              overflowWrap: "anywhere",
              wordWrap: "break-word",
            }}
          >
            Upload Wallet Statements Upload the statements provided by Wallet
            and Online Payment Service Providers
          </Typography>
          <Button>Upload File</Button>
        </Box>
      ) : (
        renderViewInterface()
      )}
    </React.Fragment>
  );
};

export default WalletFileUpload;

import React, { useState } from "react";
import { Button, useTheme } from "@mui/material";
import axios from "axios";
import ExitToAppIcon from "@mui/icons-material/ExitToApp";
import SuccessBar from "components/Snackbar/SuccessBar";
import ErrorBar from "components/Snackbar/ErrorBar";
import { axiosInstance } from "config/axiosInstance";

export interface ExportButtonProps {
  filename?: string;
  baseURL?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  title?: string;
}

const ExportButton: React.FC<ExportButtonProps> = ({
  filename,
  baseURL,
  search,
  startDate,
  endDate,
  title = "Export",
}) => {
  const theme = useTheme();
  const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleExport = async () => {
    
    const queryParams = [];
    if (search) {
      queryParams.push(`search=${search}`);
    }
    if (startDate) {
      queryParams.push(`from_date=${startDate}`);
    }
    if (endDate) {
      queryParams.push(`to_date=${endDate}`);
    }
    queryParams.push(`export=true`);
    const queryString = queryParams.length > 0 ? `&${queryParams.join("&")}` : "";
    const url = `${baseURL}${queryString}`;
    // console.log(url, "URL");
    // const header = new Headers();
    // header.append("Authorization", `Bearer ${localStorage.getItem("access_token")}`);

    try {
      const response = await axiosInstance.get(url, {
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "application/octet-stream",
      });
      const link = document.createElement("a");
      const downloadUrl = window.URL.createObjectURL(blob);

      link.href = downloadUrl;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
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
    </>
  );
};

export default ExportButton;
















// import React, { useState } from "react";
// import { Button, useTheme } from "@mui/material";
// import axios from "axios";
// import ExitToAppIcon from "@mui/icons-material/ExitToApp";
// import SuccessBar from "components/Snackbar/SuccessBar";
// import ErrorBar from "components/Snackbar/ErrorBar";
// import { axiosInstance } from "config/axiosInstance";

// export interface ExportButtonProps {
//   filename?: string;
//   baseURL?: string;
//   search?: string;
//   startDate?: string;
//   endDate?: string;
//   title?: string;
// }

// const ExportButton: React.FC<ExportButtonProps> = ({
//   filename,
//   baseURL,
//   search,
//   startDate,
//   endDate,
//   title = "Export",
// }) => {
//   const theme = useTheme();
//   const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);
//   const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
//   const [errorMsg, setErrorMsg] = useState<string>("");

//   const handleExport = async () => {
//     // console.log("testing1")
//     // const header = new Headers();
//     // header.append("Authorization", `Bearer ${localStorage.getItem("access_token")}`);
//     try {
//       const response = await axiosInstance.get(
//         `${baseURL}&search=${search}&from_date=${startDate}&to_date=${endDate}`,
//         {
//           responseType: "blob",
//         }
//       );

//       const blob = new Blob([response.data], {
//         type: "application/octet-stream",
//       });
//       const link = document.createElement("a");
//       const url = window.URL.createObjectURL(blob);

//       link.href = url;
//       link.setAttribute("download", filename);
//       document.body.appendChild(link);
//       link.click();

//       document.body.removeChild(link);
//       window.URL.revokeObjectURL(url);
//       setSuccessBarOpen(true);
//     } catch (error) {
//       if (axios.isAxiosError(error) && error.response.status === 403) {
//         const blobError = error.response.data;
//         const text = await blobError.text();
//         const errorMessage = JSON.parse(text);
//         setErrorMsg(
//           errorMessage.message && errorMessage.service
//             ? `You don't have permission to access ${errorMessage.service}`
//             : "You don't have permission to access this Service/Action"
//         );
//       }
//       setSnackbarErrorOpen(true);
//     }
//   };

//   return (
//     <>
//       <SuccessBar
//         snackbarOpen={successBarOpen}
//         setSnackbarOpen={setSuccessBarOpen}
//         message="File Exported Successfully"
//       />
//       <ErrorBar
//         snackbarOpen={snackbarErrorOpen}
//         setSnackbarOpen={setSnackbarErrorOpen}
//         message={errorMsg}
//       />

//       <Button
//         variant="outlined"
//         onClick={handleExport}
//         startIcon={<ExitToAppIcon />}
//         sx={{
//           width: "fit-content",
//           borderRadius: "100px",
//           padding: "6px 24px",
//           fontSize: "14px",
//           fontWeight: 600,
//           lineHeight: "20px",
//           color: theme.palette.primary.main,
//           borderColor: theme.palette.primary.main,
//           "&:hover": {
//             backgroundColor: theme.palette.primary.light,
//             borderColor: theme.palette.primary.main,
//           },
//         }}
//       >
//         {title}
//       </Button>
//     </>
//   );
// };

// export default ExportButton;

import React, { useState } from "react";
import { Box, Typography, useTheme } from "@mui/material";

import SearchText from "components/Button/Search";
import ReceiptTable from "components/Table/TanstackTable";
import WalletFileUpload from "components/Reconciliation/WalletFileUpload";
import { UploadHistoryTableHeader } from "constants/Reconciliation/UploadHistoryTableHeader";

const StaticData = [
  {
    file_name: "Khalti_Statement_NAVYA.pdf",
    transactions: 2317,
    upload_date: "2024-11-02T04:13:01 -06:-45",
  },
  {
    file_name: "CIPS_Statement_NAVYA.pdf",
    transactions: 2265,
    upload_date: "2024-12-07T12:12:54 -06:-45",
  },
  {
    file_name: "eSewa_Statement_NAVYA.pdf",
    transactions: 1609,
    upload_date: "2024-10-17T08:46:53 -06:-45",
  },
  {
    file_name: "CIPS_Statement_NAVYA.pdf",
    transactions: 3753,
    upload_date: "2024-10-22T03:06:28 -06:-45",
  },
  {
    file_name: "CIPS_Statement_NAVYA.pdf",
    transactions: 2758,
    upload_date: "2025-10-13T05:39:45 -06:-45",
  },
  {
    file_name: "eSewa_Statement_NAVYA.pdf",
    transactions: 3748,
    upload_date: "2024-05-14T02:51:52 -06:-45",
  },
];

const StatementUpload = () => {
  const theme = useTheme();
  const [searchValue, setSearchValue] = useState<string>("");

  const handleClose = () => {};
  const handleUpload = () => {};

  return (
    <React.Fragment>
      <Box
        sx={{
          maxWidth: "1300px",
          mt: 2,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <Typography
          sx={{ fontSize: "16px", fontWeight: 500, color: "#172554" }}
        >
          Wallet Statement Upload
        </Typography>
        <WalletFileUpload
          onClose={handleClose}
          onUploadComplete={handleUpload}
        />
        <Box
          sx={{
            width: { sm: "100%", lg: "150%" },
            border: "1px solid #e0e0e0",
            borderRadius: "16px",
            display: "flex",
            flexDirection: "column",
            padding: 2,
            gap: 2,
          }}
        >
          <Typography
            sx={{ fontSize: "16px", fontWeight: 500, color: "#172554" }}
          >
            Upload History
          </Typography>

          <Box>
            <SearchText
              title="Search..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </Box>

          <Box sx={{ width: { sm: "100%", md: "75%" } }}>
            <ReceiptTable
              data={StaticData}
              columns={UploadHistoryTableHeader}
            />
          </Box>
        </Box>
      </Box>
    </React.Fragment>
  );
};

export default StatementUpload;

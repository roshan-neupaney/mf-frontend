import React, { useState } from "react";
import { Box, Button, Typography, useTheme } from "@mui/material";

import { PostingTable } from "components/Table/PostingTable";
import ReconcileCards from "components/Reconciliation/ReconcileCards";
import { ReconcileTableHeader } from "constants/Reconciliation/ReconcileTableHeader";

const transactionData = [
  {
    label: "Difference",
    value: 4200,
  },
  {
    label: "Pending Transaction",
    value: 42,
  },
  {
    label: "Unreconciled",
    value: 134,
  },
  {
    label: "Reconciled",
    value: 230,
  },
];

const tableData = [
  {
    upload_date: "2025-02-12",
    transaction_id: "sptx-12345",
    amount: 5000,
    status: "success",
  },
  {
    upload_date: "2025-02-12",
    transaction_id: "sptx-12345",
    amount: 5000,
    status: "success",
  },
  {
    upload_date: "2025-02-12",
    transaction_id: "sptx-12345",
    amount: 5000,
    status: "success",
  },
  {
    upload_date: "2025-02-12",
    transaction_id: "sptx-12345",
    amount: 5000,
    status: "success",
  },
];

const Reconcile = () => {
  const theme = useTheme();
  const [selectedRows, setSeletedRows] = useState([]);
  return (
    <React.Fragment>
      <Box
        sx={{
          mt: 3,
          width: { sm: "100%", md: "150%" },
          gap: 4,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <ReconcileCards reconcileData={transactionData} />
        <Box
          sx={{
            border: `1px solid ${theme.palette.secondary[300]}`,
            borderRadius: "16px",
            padding: 2,
            width: { sm: "100%", md: "70%" },
          }}
        >
          <Typography
            sx={{ fontSize: "16px", fontWeight: 500, color: "#1C3557" }}
          >
            List of Transaction
          </Typography>

          <PostingTable
            columns={ReconcileTableHeader}
            data={tableData}
            setSelectedRows={setSeletedRows}
          />
          <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
            <Button
              variant="contained"
              sx={{
                mt: 2,
                textTransform: "none",
                backgroundColor: theme.palette.secondary.main,
                borderRadius: "24px",
              }}
            >
              Reconcile Selected
            </Button>
          </Box>
        </Box>
      </Box>
    </React.Fragment>
  );
};

export default Reconcile;

import React, { useState } from "react";
import { Box, Modal, Typography, useTheme } from "@mui/material";
import ModalTable from "components/Table/ModalTable";
import ExportPDFButton from "components/Button/ExportPDFButton";
import UploadFileViewModal from "./UploadFileViewModal";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: { sm: "90%", md: "95%", lg: "95%", xl: "95%" },
  bgcolor: "background.paper",
  borderRadius: "8px",
  p: 4,
};

interface ModalDataProps {
  open: boolean;
  data: any[];
  handleClose: any;
  id?: number;
  isExport?: boolean;
  txn_number?: number;
  cheque_number?: string;
  narration?: string;
  filePath?: string;
}

const TableModal = ({
  open,
  data,
  handleClose,
  id,
  isExport = false,
  txn_number,
  cheque_number,
  narration,
  filePath,

}: ModalDataProps) => {
  
  const theme = useTheme();
  const BASEURL = import.meta.env.VITE_BASE_URL;
  const [viewUploadFile, setViewUploadFile] = useState<boolean>(false);

  const totalDebit = data.reduce(
    (sum, row) => sum + (parseFloat(row.drAmt) || 0),
    0
  );
  const totalCredit = data.reduce(
    (sum, row) => sum + (parseFloat(row.crAmt) || 0),
    0
  );

  const ModalHeaders = [
    {
      header: "S.No",
      accessorKey: "sn",
    },
    {
      header: "Ledger Head",
      accessorKey: "ledgerHead",
      cell: (data) => {
        return (
          <Typography sx={{ mr: 2 }}>{data.row.original.ledgerHead}</Typography>
        );
      },
      footer: () => <Typography sx={{ fontWeight: 800 }}>Total</Typography>,
    },
    {
      header: "Debit",
      accessorKey: "drAmt",
      cell: (data) => (
        <Typography
          sx={{ display: "flex", justifyContent: "flex-end", width: "75px" }}
        >
          {data.row.original.drAmt
            ? Number(data.row.original.drAmt)
                .toFixed(2)
                .replace(/\d(?=(\d{3})+\.)/g, "$&,")
            : data.row.original.drAmt === 0
            ? "0.00"
            : ""}
        </Typography>
      ),
      footer: () => (
        <Typography
          sx={{
            fontWeight: 800,
            display: "flex",
            justifyContent: "flex-end",
            width: "76px",
            mr: 5,
          }}
        >
          {totalDebit
            ? totalDebit.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,")
            : totalDebit === 0
            ? "0.00"
            : ""}
        </Typography>
      ),
    },
    {
      header: "Credit",
      accessorKey: "crAmt",
      cell: (data) => (
        <Typography
          sx={{ display: "flex", justifyContent: "flex-end", width: "72px" }}
        >
          {data.row.original.crAmt
            ? Number(data.row.original.crAmt)
                .toFixed(2)
                .replace(/\d(?=(\d{3})+\.)/g, "$&,")
            : data.row.original.crAmt === 0
            ? "0.00"
            : ""}
        </Typography>
      ),
      footer: () => (
        <Typography
          sx={{
            fontWeight: 800,
            display: "flex",
            justifyContent: "flex-end",
            width: "72px",
            mr: 5,
          }}
        >
          {totalCredit
            ? totalCredit.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,")
            : totalCredit === 0
            ? "0.00"
            : ""}
        </Typography>
      ),
    },
    {
      header: "Description",
      accessorKey: "desc",
    },
  ];

  return (
    <React.Fragment>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Typography
              id="export-modal-title"
              variant="h6"
              sx={{
                fontSize: "18px",
                fontWeight: 600,
                lineHeight: "19px",
                color: "#212121",
                textAlign: "center",
                width: "max-content",
                borderBottom: `1px solid ${theme.palette.secondary.main}`,
                mb: 2,
              }}
            >
              Journal Entries
            </Typography>
            {isExport && (
              <ExportPDFButton
                baseURL={`${BASEURL}/accounting/api/v1/accounting/journals/${id}/formatted/export/?export_format=pdf`}
              />
            )}
          </Box>
          <Box
            sx={{
              fontSize: "16px",
              color: theme.palette.secondary.main,
              gap: 8,
              display: "flex",
            }}
          >
            {txn_number && (
              <Typography>
                {txn_number ? `Transaction No. : ${txn_number}` : ""} {" "}
              </Typography>
            )}
            {cheque_number && (
              <Typography>
                {cheque_number ? `Cheque No. : ${cheque_number}` : ""}
              </Typography>
            )}
          </Box>
          <Box sx={{ maxHeight: "440px", overflowY: "auto" }}>
            <ModalTable columns={ModalHeaders} data={data} />
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mt: 0.5,
              gap: 1,
            }}
            >
            {narration && narration.length > 0 && (
            <Box sx={{
              display: "flex",
              gap: 1,
            }}>
             <Typography sx={{ fontWeight: 800 }}>Narration:</Typography>
             <Typography>{narration || ""}</Typography>
            </Box>
          )}

           { filePath && filePath.length > 0 && (
            <Typography 
             onClick={() => setViewUploadFile(true)}
              sx={{
                color: theme.palette.secondary.main,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Attached Document
            </Typography>
          )}
            <UploadFileViewModal
              open={viewUploadFile}
              setOpen={setViewUploadFile}
              path={`${filePath}`}
            />
          </Box>
        </Box>
      </Modal>
    </React.Fragment>
  );
};

export default TableModal;

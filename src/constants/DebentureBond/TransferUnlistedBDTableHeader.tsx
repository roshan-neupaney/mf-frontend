/* eslint-disable react-hooks/rules-of-hooks */
import { useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { ColumnDef } from "@tanstack/react-table";
import { yupResolver } from "@hookform/resolvers/yup";
import { Typography, Box, Button, Modal, useTheme } from "@mui/material";

import { colorTokens } from "../../theme";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TransactionDateField from "components/DateField/TransactionDate";
import { useTransferUnlistedBD } from "services/BondAndDebenture/TransferBDServices";
import { IndeterminateCheckbox } from "components/Table/PostingTable";

export interface UnlistedBDData {
  id: number;
  bond: number;
  applied_units: string;
  purchase_price: string;
  total_amount: string;
  bonus_type: string;
  alloted_date: string;
  transfer_date: string;
  is_transfer: boolean;
  remarks: any;
  created_at: string;
  updated_at: string;
  symbol: string;
  sector: string;
  bonus_date: string;
  created_by: {
    id: number;
    username: string;
    full_name: string;
  };
  updated_by: {
    id: number;
    username: string;
    full_name: string;
  };
}

export const BDTableHeader: ColumnDef<UnlistedBDData>[] = [
  {
    header: "Symbol",
    accessorKey: "symbol",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data?.row?.original?.symbol || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Units",
    accessorKey: "units",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data?.row?.original?.applied_units || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Purchase Price",
    accessorKey: "purchase_price",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            textAlign: "right",
            width: "85px",
          }}
        >
          {Number(data?.row?.original?.purchase_price)?.toLocaleString(
            undefined,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          ) || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Total Amount",
    accessorKey: "total_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            textAlign: "right",
            width: "75px",
          }}
        >
          {Number(data?.row?.original?.total_amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }) || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Application Type",
    accessorKey: "share_type",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            textAlign: "left",
            textTransform: "uppercase",
          }}
        >
          {data?.row?.original?.bonus_type || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Allotment Date",
    accessorKey: "alloted_date",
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
          {data?.row?.original?.alloted_date?.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },
];

export const TransferBDTableEntryHeader = [
  {
    header: "SN",
    accessorKey: "sn",
    cell: ({ row }) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {row?.index + 1}
        </Typography>
      );
    },
  },
  ...BDTableHeader,
  {
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      const theme = useTheme();
      const schema = yup
        .object({
          transaction_date: yup.mixed().required("Transfer Date is required"),
        })
        .required();
      const {
        control,
        handleSubmit,
        formState: { errors },
      } = useForm({
        resolver: yupResolver(schema),
        defaultValues: { transaction_date: dayjs() },
      });
      const [errorMessage, setErrorMessage] = useState<string>("");
      const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
      const [successMessage, setSuccessMessage] = useState<string>("");
      const [errorBarOpen, setErrorBarOpen] = useState<boolean>(false);
      const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);

      const { mutate: transferUnlistedBD } = useTransferUnlistedBD();

      const handleTransfer = () => {
        setConfirmOpen(true);
      };

      const handleConfirmClose = () => {
        setConfirmOpen(false);
      };

      const handleStockTransfer = (formData) => {
        const payload = {
          unlisted_bond_ids: [data?.row?.original?.id],
          transfer_date: formData.transaction_date.format("YYYY-MM-DD"),
        };

        transferUnlistedBD(payload, {
          onSuccess: () => {
            setSuccessMessage(
              `Unlisted ${data.row.original.symbol} Transferred to Posting list Successfully.`
            );
            setSuccessBarOpen(true);
            setConfirmOpen(false);
            // refetch();
          },
          onError: (error: any) => {
            setErrorBarOpen(true);
            if (error.response) {
              setErrorMessage(
                error.response.data.details
                  ? error.response.data.details
                  : error.response.data.unlisted_share_ids
                  ? "Unlisted Share ID Is required"
                  : "An error occurred while transferring Unlisted Bond/Debenture."
              );
            } else {
              setErrorMessage(
                "An error occurred while transferring Unlisted Bond/Debenture."
              );
            }
          },
        });
      };

      return (
        <>
          <SuccessBar
            snackbarOpen={successBarOpen}
            setSnackbarOpen={setSuccessBarOpen}
            message={successMessage}
          />
          <ErrorBar
            snackbarOpen={errorBarOpen}
            setSnackbarOpen={setErrorBarOpen}
            message={errorMessage}
          />
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "flex-start",
              gap: 1.5,
            }}
            component="form"
          >
            <Modal open={confirmOpen} onClose={handleConfirmClose}>
              <Box
                sx={{
                  maxWidth: "450px",
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: { sm: "50%", md: "30%", lg: "35%" },
                  bgcolor: "background.paper",
                  borderRadius: "24px",
                  p: 4,
                  textAlign: "flex-start",
                }}
              >
                <HeaderDesc title="Transfer Detail" />
                <Box sx={{ mt: 2, width: "50%" }}>
                  <TransactionDateField
                    dateLabel1="Transfer Date"
                    control={control}
                  />
                  {errors.transaction_date && (
                    <Typography sx={{ color: "red" }}>
                      {errors.transaction_date.message}
                    </Typography>
                  )}
                </Box>
                <Typography sx={{ mt: 2 }}>
                  Are you sure you want to transfer
                  <strong> {data.row.original.symbol} </strong>
                  to Listed?
                </Typography>
                <Box
                  sx={{
                    mt: 2,
                    display: "flex",
                    justifyContent: "space-around",
                    gap: 2,
                  }}
                >
                  <Button
                    sx={{
                      width: "148px",
                      borderRadius: "100px",
                      padding: "6px 24px",
                      textTransform: "none",
                      backgroundColor: theme.palette.secondary.main,
                      "&:hover": {
                        bgcolor: theme.palette.primary.main,
                      },
                    }}
                    variant="contained"
                    onClick={handleSubmit(handleStockTransfer)}
                  >
                    Transfer
                  </Button>
                  <Button
                    sx={{
                      width: "148px",
                      textTransform: "none",
                      borderRadius: "100px",
                      padding: "6px 24px",
                      color: theme.palette.secondary.main,
                      "&:hover": {
                        bgcolor: theme.palette.primary.mediumColor,
                      },
                    }}
                    variant="outlined"
                    onClick={handleConfirmClose}
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
            </Modal>

            <Box
              onClick={handleTransfer}
              sx={{
                display: "flex",
                justifyContent: "flex-start",
                color: colorTokens.mainColor[600],
                "&:hover": {
                  textDecoration: "underline",
                  cursor: "pointer",
                },
              }}
            >
              <Typography sx={{ fontSize: "14px", fontWeight: "bold" }}>
                Transfer To Listed
              </Typography>
            </Box>
          </Box>
        </>
      );
    },
  },
];

export const BDPostingTableHeader = [
  {
    accessorKey: "select",
    header: ({ table }) => (
      <IndeterminateCheckbox
        {...{
          checked: table.getIsAllRowsSelected(),
          indeterminate: table.getIsSomeRowsSelected(),
          onChange: table.getToggleAllRowsSelectedHandler(),
        }}
      />
    ),
    cell: ({ row }) => (
      <IndeterminateCheckbox
        {...{
          checked: row.getIsSelected(),
          disabled: !row.getCanSelect(),
          indeterminate: row.getIsSomeSelected(),
          onChange: row.getToggleSelectedHandler(),
        }}
      />
    ),
  },
  ...BDTableHeader,
  {
    header: "Transfer Date",
    accessorKey: "alloted_date",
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
          {data?.row?.original?.transfer_date?.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Transferred By",
    accessorKey: "created_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            textAlign: "left",
            width: "max-content",
            textTransform: "capitalize",
          }}
        >
          {data?.row?.original?.created_by?.full_name || "N/A"}
        </Typography>
      );
    },
  },
];

export const TransferredBDListTableHeader = [
  {
    header: "SN",
    accessorKey: "sn",
    cell: ({ row }) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {row?.index + 1}
        </Typography>
      );
    },
  },
  ...BDTableHeader,
  {
    header: "Transfer Date",
    accessorKey: "alloted_date",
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
          {data?.row?.original?.alloted_date?.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Transferred By",
    accessorKey: "created_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            textAlign: "left",
            width: "max-content",
            textTransform: "capitalize",
          }}
        >
          {data?.row?.original?.created_by?.full_name || "N/A"}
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
            fontWeight: "400px",
            textAlign: "left",
            width: "max-content",
            textTransform: "capitalize",
          }}
        >
          {data?.row?.original?.updated_by?.full_name || "N/A"}
        </Typography>
      );
    },
  },
];

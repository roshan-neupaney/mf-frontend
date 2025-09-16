import { useEffect, useState } from "react";
import axios from "axios";
import InfoIcon from "@mui/icons-material/Info";
import { Visibility } from "@mui/icons-material";
import { ColumnDef } from "@tanstack/react-table";
import {
  Typography,
  Box,
  Modal,
  Button,
  Grid,
  useTheme,
  CircularProgress,
} from "@mui/material";

import { colorTokens } from "../../theme";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import {
  useCancelFixedDeposit,
  useSettleFixedDepositData,
} from "services/Fixed Deposit/FixedDepositService";
import TransactionDateField from "components/DateField/TransactionDate";
import { useForm } from "react-hook-form";
import dayjs from "dayjs";

// Modal component to display fixed deposit details and handle cancellation
const FixedDepositDetailsModal = ({ open, setOpen, data }) => {
  const theme = useTheme();
  const { control, watch } = useForm({
    defaultValues: {
      transaction_date: dayjs(),
    },
  });

  const cancellationSettlementDate = watch("transaction_date");

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successbarOpen, setSuccessbarOpen] = useState<boolean>(false);
  const [confirmSettleOpen, setConfirmSettleOpen] = useState<boolean>(false);
  const [errorbarSettelOpen, setErrorbarSettelOpen] = useState<boolean>(false);
  const [settlementErrorMessage, setSettlementErrorMessage] =
    useState<string>("");
  const [successbarSettelOpen, setSuccessbarSettelOpen] =
    useState<boolean>(false);

  const { mutate: cancelDeposit, isPending: cancelDepositPending } =
    useCancelFixedDeposit(data["Deposit ID"]);

  const { mutate: settleDeposit, isPending: settleDepositPending } =
    useSettleFixedDepositData(data["Deposit ID"]);

  const handleClose = () => setOpen(false);

  const handleCancel = () => {
    setConfirmOpen(true);
  };

  const handleSettle = () => {
    setConfirmSettleOpen(true);
  };

  const handleConfirmCancel = (value) => {
    const payload = {
      cancelled_date: cancellationSettlementDate.format("YYYY-MM-DD"),
      cancellation_charge: Number(value),
    };

    cancelDeposit(payload, {
      onSuccess: () => {
        setOpen(false);
        setSuccessbarOpen(true);
      },
      onError: (error) => {
        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.cancellation_charge
              ? error.response.data.cancellation_charge[0]
              : "Error occured while cancelling fixed deposit"
          );
        }
        setOpen(false);
        setErrorbarOpen(true);
      },
    });
    setConfirmOpen(false);
    setOpen(false);
  };

  const handleConfirmSettle = () => {
    settleDeposit(
      {
        settled_date: cancellationSettlementDate.format("YYYY-MM-DD"),
      },
      {
        onSuccess: () => {
          setOpen(false);
          setSuccessbarSettelOpen(true);
        },
        onError: (error) => {
          if (axios.isAxiosError(error) && error.response) {
            setSettlementErrorMessage(
              error.response.data.details
                ? error.response.data.details
                : "Error occured while settling fixed deposit"
            );
          }
          setOpen(false);
          setErrorbarSettelOpen(true);
        },
      }
    );
    setConfirmSettleOpen(false);
    setOpen(false);
  };

  const handleConfirmClose = () => {
    setConfirmOpen(false);
  };

  const handleConfirmSettleClose = () => {
    setConfirmSettleOpen(false);
  };

  return (
    <>
      <SuccessBar
        snackbarOpen={successbarOpen}
        message={"Successfully Cancled!"}
        setSnackbarOpen={setSuccessbarOpen}
      />
      <ErrorBar
        snackbarOpen={errorbarOpen}
        setSnackbarOpen={setErrorbarOpen}
        message={errorMessage}
      />

      <SuccessBar
        snackbarOpen={successbarSettelOpen}
        message={"Successfully Settled!"}
        setSnackbarOpen={setSuccessbarSettelOpen}
      />
      <ErrorBar
        snackbarOpen={errorbarSettelOpen}
        message={settlementErrorMessage}
        setSnackbarOpen={setErrorbarSettelOpen}
      />

      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { sm: "90%", md: "60%" },
            bgcolor: "background.paper",
            borderRadius: "8px",
            p: 3,
          }}
        >
          <HeaderDesc title="Deposit Details" />

          <Grid
            container
            sx={{ mt: 2.5, columnGap: { xs: 4, lg: 6 }, rowGap: 1.5 }}
          >
            {Object.entries(data).map(([key, value]) => (
              <Grid
                item
                xs={5.5}
                key={key}
                sx={{
                  borderBottom: `1px solid ${theme.palette.secondary.lightGrey}`,
                }}
              >
                <Typography
                  sx={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span style={{ fontWeight: "bold" }}>{key} </span>
                  <span style={{ color: theme.palette.secondary[700] }}>
                    {" "}
                    {String(value)}{" "}
                  </span>
                </Typography>
              </Grid>
            ))}
          </Grid>

          {data.Status === "Matured" ? (
            <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
              <InfoIcon color="disabled" />
              <Typography sx={{ color: colorTokens.grey[500] }}>
                This fixed deposit has reached it’s maturity date. It can now be
                settled
              </Typography>
            </Box>
          ) : null}

          <Box sx={{ my: 2, width: { sm: "30%", md: "30%", lg: "25%" } }}>
            <TransactionDateField
              dateLabel1="Cancellation/Settlement Date"
              control={control}
            />
          </Box>

          <Button
            variant="contained"
            sx={{
              mr: 2,
              borderRadius: "24px",
              backgroundColor: theme.palette.secondary.main,
              "&:hover": {
                bgcolor: theme.palette.primary.main,
              },
            }}
            onClick={handleCancel}
            disabled={cancelDepositPending}
          >
            Cancel Fixed Deposit
            {cancelDepositPending && (
              <CircularProgress
                size={20}
                sx={{ ml: 1, color: theme.palette.primary.main }}
              />
            )}
          </Button>

          {data.Status === "Matured" ? (
            <Button
              variant="outlined"
              sx={{
                borderRadius: "24px",
                color: theme.palette.secondary.main,
                "&:hover": {
                  bgcolor: theme.palette.primary.mediumColor,
                },
              }}
              onClick={handleSettle}
              disabled={settleDepositPending}
            >
              Settle Fixed Deposit
              {settleDepositPending && (
                <CircularProgress
                  size={20}
                  sx={{ ml: 1, color: theme.palette.primary.main }}
                />
              )}
            </Button>
          ) : null}
        </Box>
      </Modal>

      <Modal open={confirmOpen} onClose={handleConfirmClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "30%",
            bgcolor: "background.paper",
            borderRadius: "8px",
            p: 4,
            textAlign: "center",
          }}
        >
          <Typography variant="h6" component="h2">
            Confirmation
          </Typography>
          <Typography sx={{ mt: 2 }}>
            Are you sure you want to cancel this Fixed Deposit?
          </Typography>

          <Box sx={{ mt: 3, display: "flex", justifyContent: "space-around" }}>
            <Button
              color="error"
              variant="contained"
              onClick={() =>
                handleConfirmCancel(data["Cancellation Charge (%)"])
              }
            >
              Confirm
            </Button>
            <Button
              sx={{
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

      <Modal open={confirmSettleOpen} onClose={handleConfirmSettleClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "30%",
            bgcolor: "background.paper",
            borderRadius: "8px",
            p: 4,
            textAlign: "center",
          }}
        >
          <Typography variant="h6" component="h2">
            Confirmation
          </Typography>
          <Typography sx={{ mt: 2 }}>
            Are you sure you want to Settle this Fixed Deposit?
          </Typography>

          <Box sx={{ mt: 3, display: "flex", justifyContent: "space-around" }}>
            <Button
              sx={{
                backgroundColor: theme.palette.secondary.main,
                "&:hover": {
                  bgcolor: theme.palette.primary.main,
                },
              }}
              variant="contained"
              onClick={handleConfirmSettle}
            >
              Confirm
            </Button>
            <Button
              sx={{
                color: theme.palette.secondary.main,
                "&:hover": {
                  bgcolor: theme.palette.primary.mediumColor,
                },
              }}
              variant="outlined"
              onClick={handleConfirmSettleClose}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export interface FDTableList {
  id: number;
  tax_on_interest_rate: string;
  deposit_method: string;
  account_number: string;
  transfer_charges: string;
  deposit_amount: string;
  interest_interval: string;
  interest_rate: string;
  deposit_date: string;
  maturity_date: string;
  cancellation_charge: string;
  remarks: any;
  cancelled_date: any;
  created_at: string;
  updated_at: string;
  bank: string;
  bank_account: number;
  collection_account: number;
  deposit_from: number;
  remaining_days: number;
  fix_deposit_amount: number;
  fix_deposit_start_date: string;
  fix_deposit_end_date: string;
  intervals: string;
  accured_intrest: number;
  reaming_days: number;
  entered_by: string;
  authorized_by: string;
}

// Column definitions for the table
export const FixedDepositTableEntryHeader: ColumnDef<FDTableList>[] = [
  {
    header: "SN",
    accessorKey: "sn",
    cell: ({ row }) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
        >
          {row?.index + 1}
        </Typography>
      );
    },
  },
  {
    header: "FD Name",
    accessorKey: "account_number",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
        >
          {data?.row?.original?.account_number ?? "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Bank Name",
    accessorKey: "bank_name",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
        >
          {data?.row?.original?.bank ?? "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Deposit Date",
    accessorKey: "deposit_date",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
          }}
        >
          {data?.row?.original?.deposit_date?.split("T")[0] ?? "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Maturity Date",
    accessorKey: "maturity_date",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            width: "max-content",
          }}
        >
          {data?.row?.original?.fix_deposit_end_date ?? "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Days until Maturity",
    accessorKey: "days_until_interest",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
        >
          {data?.row?.original?.reaming_days ?? "-"}
        </Typography>
      );
    },
  },
  {
    header: "Interest Rate (%)",
    accessorKey: "interest_rate",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
        >
          {data?.row?.original?.interest_rate ?? "-"}
        </Typography>
      );
    },
  },
  {
    header: "Deposit Amount",
    accessorKey: "deposit_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: "90px",
          }}
        >
          {Number(data?.row?.original?.fix_deposit_amount).toLocaleString() ??
            "-"}
        </Typography>
      );
    },
  },

  {
    header: "Accrued Interest",
    accessorKey: "interest_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: { lg: "45px", xl: "92px" },
          }}
        >
          {data?.row?.original?.accured_intrest?.toLocaleString(undefined, {
            maximumFractionDigits: 2,
            minimumFractionDigits: 2,
          }) ?? "-"}
        </Typography>
      );
    },
  },

  {
    header: "Cancellation Charge (%)",
    accessorKey: "cancellation_charge",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: { lg: "55px", xl: "130px" },
          }}
        >
          {data?.row?.original?.cancellation_charge
            ? Number(data?.row?.original?.cancellation_charge)
            : "-"}
        </Typography>
      );
    },
  },
  {
    header: "Entry By",
    accessorKey: "entered_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            textTransform: "capitalize",
          }}
        >
          {data?.row?.original?.entered_by || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Approved By",
    accessorKey: "authorized_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            textTransform: "capitalize",
          }}
        >
          {data?.row?.original?.authorized_by || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      const [open, setOpen] = useState<boolean>(false);

      const handleView = () => {
        setOpen(true);
      };

      const remainingDays = data.row.original.reaming_days;
      let depositStatus = "Matured";
      if (remainingDays > 0) {
        depositStatus = "Active";
      }
      const interestFrequency =
        data.row.original.intervals === "monthly"
          ? "Monthly"
          : data.row.original.intervals === "quarterly"
          ? "Quarterly"
          : data.row.original.intervals === "semi-annually"
          ? "Semi-Annually"
          : "Annually";

      function NumberSystem(value: number) {
        return value.toLocaleString("en-IN", {
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        });
      }
      const modalData = {
        "Deposit ID": data.row.original.id.toString(),
        "Deposit Amount":
          NumberSystem(data.row.original.fix_deposit_amount) || "N/A",
        "Interest Rate":
          NumberSystem(Number(data.row.original.interest_rate)) || "N/A",
        "Interest Amount":
          NumberSystem(Number(data.row.original.accured_intrest)) || "N/A",
        "Bank Name": data.row.original.bank || "N/A",
        "Cancellation Charge (%)":
          data.row.original.cancellation_charge === null
            ? "N/A"
            : data.row.original.cancellation_charge,
        "Deposit Date":
          data.row.original.fix_deposit_start_date.split("T")[0] || "N/A",
        "Maturity Date": data.row.original.fix_deposit_end_date || "N/A",
        "Days Until Next Interest": data.row.original.reaming_days ?? "N/A",
        Interval: interestFrequency || "N/A",
        Status: depositStatus,
        "Transfer Charge": data.row.original.transfer_charges || "N/A",
      };

      return (
        <>
          <FixedDepositDetailsModal
            open={open}
            setOpen={setOpen}
            data={modalData}
          />
          <Box
            onClick={handleView}
            sx={{
              display: "flex",
              justifyContent: "center",
              flexDirection: "row",
              alignItems: "center",
              gap: 0.6,
              color: colorTokens.mainColor[600],
              "&:hover": {
                textDecoration: "underline",
                cursor: "pointer",
              },
            }}
          >
            <Visibility sx={{ fontSize: "14px", fontWeight: 600 }} />
            <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
              View
            </Typography>
          </Box>
        </>
      );
    },
  },
];

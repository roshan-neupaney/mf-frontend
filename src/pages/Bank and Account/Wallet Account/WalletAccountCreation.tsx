import React, { useState } from "react";
import * as yup from "yup";
import { isAxiosError } from "axios";
import dayjs, { Dayjs } from "dayjs";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Box,
  MenuItem,
  Select,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TransactionDateField from "components/DateField/TransactionDate";

import { usePostCreateWalletAccount } from "services/BankAccount/WalletAccountServices";

type WalletData = {
  merchant_id: string;
  vendor_name: string;
  wallet_number: string;
  transaction_date: Dayjs;
};

const schema = yup
  .object({
    vendor_name: yup.string().required("Vendor Name is required"),
    wallet_number: yup.string().required("Account Number is required"),
    merchant_id: yup.string().label("Vendor Name is required").optional(),
    transaction_date: yup.mixed().required("Apply Date is required").nullable(),
  })
  .required();

const WalletType = [
  { label: "eSewa", value: "ESEWA" },
  { label: "Khalti", value: "KHALTI" },
  { label: "IME Pay", value: "IME_PAY" },
  { label: "Connect IPS", value: "CIPS" },
];

const WalletAccountCreation = () => {
  const theme = useTheme();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<WalletData>({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      vendor_name: "ESEWA",
      merchant_id: "",
      wallet_number: "",
      transaction_date: dayjs(),
    },
  });

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);

  const { mutate: walletAccountCreation, isPending } =
    usePostCreateWalletAccount();

  const handleWalletSetup = (data: WalletData) => {
    const payload = {
      payment_method: data.vendor_name,
      merchant_id: data.merchant_id,
      wallet_number: data.wallet_number,
      effective_date: dayjs(data.transaction_date).format("YYYY-MM-DD"),
    };
    walletAccountCreation(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        reset({
          vendor_name: "ESEWA",
          merchant_id: "",
          wallet_number: "",
        });
      },
      onError: (error: any) => {
        if (isAxiosError(error) && error.response) {
          setErrorbarOpen(true);
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.wallet_number
              ? error.response.data.wallet_number
              : error.response.data.merchant_id
              ? `Merchant ID: ${error.response.data.merchant_id}`
              : "An error occured while approving wallet account."
          );
        } else {
          setErrorbarOpen(true);
          setErrorMessage("An error occured while approving wallet account.");
        }
      },
    });
  };

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={snackbarOpen}
        setSnackbarOpen={setSnackbarOpen}
        message={"Wallet account created successfully."}
      />

      <ErrorBar
        message={errorMessage}
        snackbarOpen={errorbarOpen}
        setSnackbarOpen={setErrorbarOpen}
      />
      <Box
        component="form"
        onSubmit={handleSubmit(handleWalletSetup)}
        sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}
      >
        <Box sx={{ width: "50px" }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            Wallet Account Detail
          </Typography>
        </Box>
        <Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Box sx={{ width: "50%", flex: "calc(50%-1rem)" }}>
              <TypographyLabel title={"Payment Method"} />
              <Controller
                name="vendor_name"
                control={control}
                render={({ field }) => (
                  <Select {...field} size="small" fullWidth>
                    {WalletType.map((item) => (
                      <MenuItem value={item.value}>{item.label}</MenuItem>
                    ))}
                  </Select>
                )}
              />
            </Box>

            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Merchant ID"} />
              <Controller
                name="merchant_id"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please enter merchant id"
                    error={!!errors.merchant_id}
                    helperText={errors.merchant_id?.message}
                  />
                )}
              />
            </Box>

            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Wallet Number"} />
              <Controller
                name="wallet_number"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please enter your wallet number"
                    error={!!errors.wallet_number}
                    helperText={errors.wallet_number?.message}
                  />
                )}
              />
            </Box>

            <Box sx={{ width: "50%" }}>
              <TransactionDateField
                control={control}
                dateLabel1="Effective Date"
              />
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
            <InfoOutlinedIcon color="disabled" fontSize="small" />
            <Typography
              sx={{ color: theme.palette.secondary[500], fontSize: "14px" }}
            >
              {`${watch("vendor_name")}`} - {watch("wallet_number")} will be the
              created sub-ledger head
            </Typography>
          </Box>
        </Box>

        <RoundedButton title1="Create Wallet Account" loading={isPending} />
      </Box>
    </React.Fragment>
  );
};

export default WalletAccountCreation;

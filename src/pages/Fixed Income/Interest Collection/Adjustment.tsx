import React, { useEffect, useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Autocomplete,
  Box,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import {
  useGetBankDetailData,
  usePatchInterestCollectionData,
} from "services/InterestCollection/InterestCollectionServices";
import TransactionDateField from "components/DateField/TransactionDate";

const validationSchema = yup.object().shape({
  bank_name: yup.string().required("Bank Name is required").optional(),
  bank_account: yup.string().required("Bank Account is required").optional(),
  amount: yup.string().min(0, "Amount must be greater than 0"),
  transaction_date: yup.mixed().required("Transaction Date is required"),
  received_amount: yup
    .number()
    .required("Actual Interest Received is required")
    .positive("Actual Interest Received must be positive")
    .min(0, "Actual Interest Received must be greater than 0")
    .typeError("Actual Interest Received must be a number"),
});

const Adjustment = ({ onTransactionSuccess, adjustmentData }) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      transaction_date: dayjs(),
    },
  });

  const id: number = adjustmentData?.id;
  const bank_id: number = adjustmentData?.bank_id;
  const FDName: string = adjustmentData?.interest_name;
  const amount: string = adjustmentData?.intrest_paid_amount;
  const interestType: string = adjustmentData?.interest_type;
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successbarOpen, setSuccessbarOpen] = useState<boolean>(false);

  const [AllBanks, setAllBanks] = useState([]);
  const [BankOptions, setBankOptions] = useState<
    { value: number; label: string }[]
  >([]);
  const [CurrentAccounts, setCurrentAccounts] = useState<
    { account_id: number; account_number: string }[]
  >([]);

  const { data: bankDetail } = useGetBankDetailData();

  const { mutate: IntrestAdjustment, isPending: InterestCollectionPending } =
    usePatchInterestCollectionData();

  const handleAddEntry = (data) => {
    const payloadForCall = {
      amount: String(amount),
      adjusted_amount: String(data.received_amount),
      interest_id: id,
      interest_collected_date: dayjs(data.transaction_date).format(
        "YYYY-MM-DD"
      ),
    };
    const payloadForOther = {
      ...payloadForCall,
      bank_id: Number(data.bank_name),
      bank_account_id: Number(data.bank_account),
    };
    const payload =
      interestType !== "call_account" ? payloadForOther : payloadForCall;
    IntrestAdjustment(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `Interest Collection for ${FDName} has been Adjusted Successfully.`
        );
        setSuccessbarOpen(true);
        onTransactionSuccess(true);
      },
      onError: (error) => {
        setErrorbarOpen(true);

        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.adjusted_amount
              ? `Adjustment Amount : ${error.response.data.adjusted_amount}`
              : error.response.data.amount
              ? `Total Interest Accrued : ${error.response.data.amount}`
              : error.response.data.bank_id
              ? "Bank is required field."
              : error.response.data.bank_account_id
              ? "Bank Account is required field."
              : "Error in Adjustment"
          );
        }
      },
    });
  };

  useEffect(() => {
    const options = bankDetail?.responseData?.map((bank) => ({
      value: bank.id,
      label: bank.bank_name,
    }));
    setBankOptions(options);
    setAllBanks(bankDetail?.responseData);
  }, [bankDetail]);

  useEffect(() => {
    if (bankDetail) {
      setValue(
        "bank_name",
        bankDetail?.responseData?.find((bank) => bank.id === bank_id)?.id
      );
      const selectedBank = bankDetail?.responseData?.find(
        (bank) => bank.id === bank_id
      );
      if (selectedBank) {
        const currentAccounts = selectedBank.bank_accounts?.CURRENT || [];
        setCurrentAccounts(currentAccounts);
      }
      if (amount) {
        setValue("amount", amount);
      }
    }
  }, [amount, bankDetail, bank_id, setValue]);

  const handleBankChange = (selectedBankId) => {
    const selectedBank = AllBanks.find((bank) => bank.id === selectedBankId);
    if (selectedBank) {
      const currentAccounts = selectedBank.bank_accounts?.CURRENT || [];
      setCurrentAccounts(currentAccounts);
    }
  };

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={successbarOpen}
        setSnackbarOpen={setSuccessbarOpen}
        message={successMessage}
      />

      <ErrorBar
        snackbarOpen={errorbarOpen}
        setSnackbarOpen={setErrorbarOpen}
        message={errorMessage}
      />

      <Box
        component="form"
        onSubmit={handleSubmit(handleAddEntry)}
        // sx={{ width: { sm: "115%", md: "125%" } }}
      >
        {interestType !== "call_account" && (
          <Box sx={{ display: "flex", flexBasis: "row", gap: 2 }}>
            <Box sx={{ width: "40%", mt: 2 }}>
              <TypographyLabel title={"Bank Name"} />
              <Controller
                name="bank_name"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <Select
                    sx={{ width: "100%" }}
                    {...field}
                    size="small"
                    onChange={(event) => {
                      field.onChange(event.target.value);
                      handleBankChange(event.target.value);
                    }}
                    error={!!errors.bank_name}
                  >
                    {BankOptions?.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
              <Typography variant="caption" color="error">
                {errors.bank_name?.message}
              </Typography>
            </Box>
            <Box sx={{ width: "40%", mt: 2 }}>
              <TypographyLabel title={"Bank Account"} />
              <Controller
                name="bank_account"
                control={control}
                defaultValue=""
                render={({ field: { onChange } }) => (
                  <Autocomplete
                    size="small"
                    options={CurrentAccounts.map((account) => ({
                      id: account.account_id,
                      label: `${account.account_number} (${
                        AllBanks.find(
                          (bank) => bank.id === Number(watch("bank_name"))
                        )?.bank_initials
                      })`,
                      account_id: account.account_id,
                    }))}
                    getOptionLabel={(option) => option.label}
                    renderInput={(params) => (
                      <TextField placeholder="" {...params} />
                    )}
                    onChange={(_, data) => onChange(data?.account_id)}
                  />
                )}
              />
              <Typography variant="caption" color="error">
                {errors.bank_account?.message}
              </Typography>
            </Box>
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            gap: 2,
            mt: 2,
          }}
        >
          <Box sx={{ width: "20%" }}>
            <TypographyLabel title={"Total Interest Accrued"} />
            <Controller
              name="amount"
              control={control}
              defaultValue={amount}
              disabled
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ margin: 0, padding: 0, width: "100%" }}
                  size="small"
                  margin="normal"
                  placeholder="4000"
                  error={!!errors.amount}
                  helperText={errors.amount?.message}
                />
              )}
            />
          </Box>
          <Box sx={{ width: "19%" }}>
            <TypographyLabel title={"Actual Interest Received"} />
            <Controller
              name="received_amount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ margin: 0, padding: 0, width: "100%" }}
                  size="small"
                  margin="normal"
                  placeholder=""
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value);
                  }}
                  error={!!errors.received_amount || Number(field.value) < 0}
                  helperText={
                    errors.received_amount?.message?.toString() ||
                    (Number(field.value) < 0
                      ? "Negative value is not acceptable"
                      : "")
                  }
                />
              )}
            />
          </Box>

          <Box sx={{ width: "40%" }}>
            <TransactionDateField
              control={control}
              dateLabel1="Interest Collection Date"
            />
          </Box>
        </Box>
        <Box mt={2}>
          <RoundedButton
            title1="Add Entry"
            onClick1={handleSubmit(handleAddEntry)}
            loading={InterestCollectionPending}
          />
        </Box>
      </Box>
    </React.Fragment>
  );
};

export default Adjustment;

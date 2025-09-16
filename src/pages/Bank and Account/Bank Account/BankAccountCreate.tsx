import { useEffect, useState } from "react";
import axios from "axios";
import * as yup from "yup";
import dayjs, { Dayjs } from "dayjs";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Box,
  TextField,
  Typography,
  MenuItem,
  useTheme,
  Select,
  Autocomplete,
  styled,
  Popper,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import { colorTokens } from "../../../theme";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import { IntervalOptions } from "constants/Bank Data/BankData";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TransactionDateField from "components/DateField/TransactionDate";

import {
  useCreateBankAccount,
  useGetBankListData,
} from "services/BankAccount/BankAccountServices";

type Data = {
  bank_name: string;
  account_number: string;
  transaction_date: Dayjs;
  bank_account_type: string;
  current_account: string;
  interest_rate: number;
  // opening_balance: number;
  minimum_balance: number;
  interval: string;
};

const schema = yup
  .object({
    bank_name: yup.string().required("Bank Name is required"),
    account_number: yup.string().required("Account Number is required"),
    bank_account_type: yup.string().required("Bank Account Type is required"),
    current_account: yup.string().optional(),
    interval: yup.string().required("Interval is required"),
    transaction_date: yup.mixed().required("Apply Date is required").nullable(),

    interest_rate: yup
      .number()
      .required("Interest Rate is required")
      .optional(),
    // opening_balance: yup
    //   .number()
    //   .positive("Opening Balance must be a positive number")
    //   .required("Opening Balance is required")
    //   .min(0, "")
    //   .optional(),
    minimum_balance: yup
      .number()
      .positive("Minimum Balance Amount must be a positive number")
      .required("Minimum Balance Amount is required")
      .typeError("Minimum Balance Amount must be a positive number")
      .min(0, "Minimum Balance Amount must be a positive number")
      .optional(),
  })
  .required();

const CustomPopper = styled(Popper)({
  "& .MuiAutocomplete-listbox": {
    maxHeight: "300px",
    overflowY: "auto",
  },
});

const BankAccountCreate = () => {
  const theme = useTheme();

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<Data>({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      bank_name: "",
      account_number: "",
      bank_account_type: "3",
      interest_rate: 0,
      // opening_balance: 0,
      minimum_balance: 0,
      interval: "Quarterly",
      transaction_date: dayjs(),
    },
  });

  const [AllBanks, setAllBanks] = useState([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [BankOptions, setBankOptions] = useState<
    { value: number; label: string }[]
  >([]);
  const [CurrentAccounts, setCurrentAccounts] = useState<
    { account_id: number; account_number: string }[]
  >([]);

  const {
    mutate: PostBankAccount,
    isError: ErrorBrokerData,
    isPending,
  } = useCreateBankAccount();
  const { data: BankList, refetch: BankListRefetch } = useGetBankListData();

  useEffect(() => {
    const options = BankList?.responseData?.map((bank) => ({
      value: bank.id,
      label: bank.bank_name,
    }));
    setBankOptions(options);
    setAllBanks(BankList?.responseData);
  }, [BankList]);

  const AccountType = watch("bank_account_type");

  const handleBankChange = (selectedBankId) => {
    const selectedBank = AllBanks?.find((bank) => bank.id === selectedBankId);
    if (selectedBank) {
      const currentAccounts = selectedBank?.bank_accounts?.CURRENT || [];
      setCurrentAccounts(currentAccounts);
    }
  };

  const handleSetupAccount = (data) => {
    const baseData = {
      bank: Number(data.bank_name),
      account_number: data.account_number,
      account_type: Number(data.bank_account_type),
      effective_date: String(dayjs(data.transaction_date).format("YYYY-MM-DD")),
    };

    const callAccountData = {
      ...baseData,
      interest_rate: data.interest_rate,
      current_account: Number(data.current_account),
      interest_interval: data.interval.toLowerCase().trim().replace(" ", "_"),
    };

    const currentAccountData = {
      ...baseData,
      minimum_balance: data.minimum_balance,
      // opening_balance: data.opening_balance,
    };

    const tempData =
      AccountType === "2"
        ? callAccountData
        : AccountType === "3"
        ? currentAccountData
        : baseData;

    PostBankAccount(tempData, {
      onSuccess: () => {
        setSnackbarOpen(true);
        BankListRefetch();
        reset();
      },
      onError: (error) => {
        setErrorbarOpen(true);

        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.account_number
              ? `Account Number : ${error.response.data.account_number[0]}`
              : error.response.data.account_type
              ? `Bank Account Type : ${error.response.data.account_type[0]}`
              : error.response.data.transaction_limit
              ? error.response.data.transaction_limit[0]
              : error.response.data.current_account
              ? error.response.data.current_account[0]
              : error.response.data.interest_rate
              ? error.response.data.interest_rate[0]
              : error.response.data.details
              ? error.response.data.details
              : "Error in submitting data!"
          );
        } else {
          setErrorMessage("Error in submitting data!");
        }
      },
    });
  };

  return (
    <>
      {snackbarOpen && (
        <SuccessBar
          snackbarOpen={snackbarOpen}
          message={"Bank Account Successfully Created!"}
          setSnackbarOpen={setSnackbarOpen}
        />
      )}

      {ErrorBrokerData && (
        <ErrorBar
          snackbarOpen={errorbarOpen}
          message={errorMessage}
          setSnackbarOpen={setErrorbarOpen}
        />
      )}

      <Box
        component="form"
        onSubmit={handleSubmit(handleSetupAccount)}
        sx={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 1 }}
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
            Account Detail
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
            <Box sx={{ display: "flex", flexDirection: "row", gap: 2, mt: 0 }}>
              <Box sx={{ width: "50%" }}>
                <TypographyLabel title={"Bank Name"} />
                <Controller
                  name="bank_name"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      options={BankOptions}
                      getOptionLabel={(option) => option.label}
                      onChange={(_, value) => {
                        field.onChange(value?.value || "");
                        handleBankChange(value?.value || "");
                      }}
                      PopperComponent={CustomPopper}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          size="small"
                          placeholder="Please Select Bank Name"
                          error={!!errors.bank_name}
                          helperText={errors.bank_name?.message}
                        />
                      )}
                    />
                  )}
                />
              </Box>
            </Box>

            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Account Number"} />
              <Controller
                name="account_number"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please Enter Your Account Number"
                    error={!!errors.account_number}
                    helperText={errors.account_number?.message}
                  />
                )}
              />
            </Box>

            <Box sx={{ width: "50%", flex: "calc(50%-1rem)" }}>
              <TypographyLabel title={"Bank Account Type"} />
              <Controller
                name="bank_account_type"
                defaultValue="3"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    size="small"
                    fullWidth
                    placeholder="Please Select Account Type"
                  >
                    <MenuItem disabled value="1">
                      Fixed Deposit
                    </MenuItem>
                    <MenuItem value="2">Call Account</MenuItem>
                    <MenuItem value="3">Current Account</MenuItem>
                  </Select>
                )}
              />

              {errors.bank_account_type && (
                <Typography color="error">
                  {errors.bank_account_type.message}
                </Typography>
              )}
            </Box>

            {AccountType === "3" && (
              <>
                <Box sx={{ width: "50%" }}>
                  <TypographyLabel title={"Minimum Balance Amount (Rs)"} />
                  <Controller
                    name="minimum_balance"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="1000000"
                        error={!!errors.minimum_balance}
                        helperText={errors.minimum_balance?.message}
                      />
                    )}
                  />
                </Box>

                {/* <Box sx={{ width: "50%" }}>
                  <TypographyLabel title={"Opening Balance (Rs)"} />
                  <Controller
                    name="opening_balance"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="1000000"
                        error={!!errors.opening_balance}
                        helperText={errors.opening_balance?.message}
                      />
                    )}
                  />
                </Box> */}
              </>
            )}

            {AccountType === "2" && (
              <>
                <Box sx={{ width: "50%", mt: 0 }}>
                  <TypographyLabel title={"Link To Current Account"} />
                  <Controller
                    name="current_account"
                    control={control}
                    defaultValue=""
                    render={({ field: { onChange } }) => (
                      <Autocomplete
                        size="small"
                        options={CurrentAccounts.map((account) => ({
                          id: account.account_id,
                          label: `${
                            AllBanks?.find(
                              (bank) => bank.id === Number(watch("bank_name"))
                            )?.bank_initials
                          } ${account.account_number} (Current Account)`,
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
                    {errors.current_account?.message}
                  </Typography>
                </Box>

                <Box sx={{ width: "50%", flex: "calc(50%)" }}>
                  <TypographyLabel title="Interest Frequency" />
                  <Controller
                    name="interval"
                    control={control}
                    render={({ field }) => (
                      <Autocomplete
                        {...field}
                        defaultValue="Quarterly"
                        size="small"
                        options={IntervalOptions}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            error={!!errors.interval}
                            helperText={errors.interval?.message}
                          />
                        )}
                        onChange={(_, data) => field.onChange(data)}
                      />
                    )}
                  />
                </Box>

                <Box sx={{ width: "50%" }}>
                  <TypographyLabel title={"Interest Rate (In %)"} />
                  <Controller
                    name="interest_rate"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="5"
                        error={!!errors.interest_rate}
                        helperText={errors.interest_rate?.message}
                      />
                    )}
                  />
                </Box>
              </>
            )}

            {/* <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Box sx={{ width: "50%" }}>
                <TypographyLabel title={"Effective Date"} />
                <Controller
                  name="opening_date"
                  control={control}
                  defaultValue={null}
                  render={({ field }) => (
                    <DatePicker
                      minDate={dayjs(
                        dayCloseNAVDate ? dayCloseNAVDate : allotmentDate
                      )}
                      maxDate={dayjs()}
                      {...field}
                      sx={{
                        width: "100%",
                        "& .MuiSvgIcon-root": {
                          width: "16px",
                          height: "16px",
                        },
                      }}
                      slotProps={{ textField: { size: "small" } }}
                      value={field.value ? dayjs(field.value) : null}
                      onChange={(date) =>
                        field.onChange(
                          date ? dayjs(date).format("YYYY-MM-DD") : null
                        )
                      }
                    />
                  )}
                />
              </Box>
            </LocalizationProvider> */}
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
              sx={{ color: colorTokens.grey[500], fontSize: "0.9rem" }}
            >
              {`${
                Number(watch("bank_name"))
                  ? AllBanks?.find(
                      (bank) => bank.id === Number(watch("bank_name"))
                    )?.bank_initials
                  : ""
              }`}
              -{" "}
              {Number(watch("bank_account_type")) === 1
                ? "FD"
                : Number(watch("bank_account_type")) === 2
                ? "CALL"
                : "CURRENT"}
              - {watch("account_number")} will be the created sub-ledger head
            </Typography>
          </Box>
        </Box>
        <Box>
          <RoundedButton title1="Create Bank Account" loading={isPending} />
        </Box>
      </Box>
    </>
  );
};

export default BankAccountCreate;

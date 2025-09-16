import React, { useState, useEffect } from "react";
import dayjs, { Dayjs } from "dayjs";
import axios from "axios";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Autocomplete,
  Box,
  TextField,
  Typography,
  useTheme,
  Select,
  MenuItem,
} from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import {
  usePostBDIPOCreate,
  useGetListedUnlistedBDList,
} from "services/BondAndDebenture/BondDebentureIPOServices";
import { useGetBankBalanceList } from "services/BankAccount/BankAccountServices";
import { DateFormatterDays } from "utils/DaysDateFormatter";

export interface IPOEntryData {
  bank: number;
  apply_date: Dayjs | string;
  bond_name: string;
  bank_name_id?: number;
  applied_units: number;
  cheque_number: string;
  deposit_amount: number;
  per_share_value: number;
  deposit_account: number;
  share_application_type: string;
}

const customMenuProps = {
  PaperProps: {
    style: {
      maxHeight: 200,
    },
  },
};

interface BankOptionType {
  value: number;
  label: string;
}
interface AccountOptionType {
  CURRENT: any;
  account_id: number;
  account_number: string;
}

const schema = yup
  .object({
    bond_name: yup.string().required("Bond Name is required"),

    applied_units: yup
      .number()
      .required("Applied Units is required")
      .positive("Applied Units must be a positive number")
      .integer("Applied Units must be an integer")
      .typeError("Applied Units must be a number")
      .min(25, "Applied Units must be a greater or equal to 25"),

    per_share_value: yup
      .number()
      .required("Per Share Value is required")
      .positive("Per Share Value must be a positive number")
      .typeError("Per Share Value must be a number")
      .min(0, "Per Share Value must be a positive number"),

    deposit_amount: yup
      .number()
      .required("Deposit Amount is required")
      .positive("Deposit Amount must be a positive number")
      .integer("Deposit Amount must be an integer")
      .typeError("Deposit Amount must be a number")
      .min(0, "Deposit Amount must be a positive number"),

    apply_date: yup.string().required("Apply Date is required"),
    bank: yup.string().required("Bank Name is required"),
    deposit_account: yup.string().required("Bank Account is required"),
    cheque_number: yup.string().required("Cheque/Payment ID is required"),
  })
  .required();

const BondAndDebentureIPOEntry = () => {
  const theme = useTheme();
  const todayDate = dayjs();

  const {
    handleSubmit,
    control,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<IPOEntryData>({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      bond_name: "",
      per_share_value: 1000,
      share_application_type: "ipo",
      apply_date: dayjs().format("YYYY-MM-DD"),
      bank: null,
      deposit_account: null,
      cheque_number: "",
    },
  });

  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate);

  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [bondSymbols, setBondSymbols] = useState<any[]>([]);
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [bankInitials, setBankInitials] = useState<string>("");
  const [BankOptions, setBankOptions] = useState<BankOptionType[]>([]);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [accountOptions, setAccountOptions] = useState<AccountOptionType[]>([]);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);

  const { mutate: BDIPOCreate, isPending: ipoCreationPending } =
    usePostBDIPOCreate();

  const { data: bankListData } = useGetBankBalanceList();
  const { data: bondList } = useGetListedUnlistedBDList(false);

  const bankName = watch("bank");
  const appliedUnits = watch("applied_units");
  const perShareValue = watch("per_share_value");

  useEffect(() => {
    const calculatedDepositAmount = (appliedUnits || 0) * (perShareValue || 0);
    setValue("deposit_amount", calculatedDepositAmount);
  }, [appliedUnits, perShareValue, setValue]);

  useEffect(() => {
    const options = bankListData?.responseData
      .filter((bank) => bank.bank_accounts.some((account) => account.CURRENT))
      .map((bank) => ({
        value: bank.id,
        label: bank.bank_name,
      }));
    setBankOptions(options);
  }, [bankListData]);

  useEffect(() => {
    if (bondList) {
      setBondSymbols(bondList?.responseData ?? []);
    }
  }, [bondList]);

  useEffect(() => {
    const currentAccount = bankListData?.responseData?.find(
      (bank) => bank.id === bankName
    );
    setBankInitials(currentAccount?.bank_initials ?? "");

    const currentAccountOption =
      currentAccount?.bank_accounts?.filter((account) => account.CURRENT) || [];

    setAccountOptions(currentAccountOption ?? ["No Option Available"]);
  }, [bankName, bankListData]);

  const handleAddEntry = (data) => {
    console.log("object", data);

    const payloadData = {
      apply_date: data.apply_date,
      bond: Number(data.bond_name),
      applied_units: Number(data.applied_units),
      per_share_value: Number(data.per_share_value),
      share_application_type: "ipo",
      bank: Number(data.bank),
      cheque_number: data.cheque_number,
      deposit_account: Number(data.deposit_account),
      deposit_amount: Number(data.deposit_amount),
    };

    BDIPOCreate(payloadData, {
      onSuccess: () => {
        setErrorMsgs(null);
        setSuccessMsgs("Bond/Debenture entry created successfully.");
        setSnackbarSuccessOpen(true);
        reset();
      },
      onError: (error: any) => {
        axios.isAxiosError(error) && error.response
          ? (() => {
              const data = error.response.data.responseData?.data;
              data
                ? (() => {
                    data.stock && data.stock.length > 0
                      ? setErrorMsgs(`Stock Name: ${data.stock[0]}`)
                      : data.applied_units && data.applied_units.length > 0
                      ? setErrorMsgs(`Applied Units: ${data.applied_units[0]}`)
                      : data.apply_date && data.apply_date.length > 0
                      ? setErrorMsgs(`Apply Date: ${data.apply_date[0]}`)
                      : data.bank && data.bank.length > 0
                      ? setErrorMsgs(`Bank: ${data.bank[0]}`)
                      : error.response.data.responseData?.data?.details
                      ? setErrorMsgs(
                          error.response.data.responseData?.data?.details[0]
                        )
                      : setErrorMsgs("Unknown error occurred.");
                  })()
                : setErrorMsgs("Unknown error occurred.");
            })()
          : setErrorMsgs("Network error occurred.");
        setSnackbarErrorOpen(true);
      },
    });
  };

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={snackbarSuccessOpen}
        setSnackbarOpen={setSnackbarSuccessOpen}
        message={successMsgs}
      />
      <ErrorBar
        snackbarOpen={snackbarErrorOpen}
        setSnackbarOpen={setSnackbarErrorOpen}
        message={errorMsgs}
      />
      <Box component="form" onSubmit={handleSubmit(handleAddEntry)}>
        <Box sx={{ width: "50px", mt: 2 }}>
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
            Application Details
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 2, mt: 2 }}>
          <Box>
            <TypographyLabel title={"Bond Name"} />
            <Controller
              name="bond_name"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  sx={{ width: "512px" }}
                  size="small"
                  value={
                    bondSymbols.find((bd) => bd.id === field.value) || null
                  }
                  options={bondSymbols}
                  getOptionLabel={(option) =>
                    `${option.bond_name} (${option.symbol})`
                  }
                  onChange={(event, value) => {
                    if (value) {
                      field.onChange(value.id);
                    } else {
                      field.onChange("");
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      error={!!errors.bond_name}
                      helperText={errors.bond_name?.message}
                    />
                  )}
                  renderOption={(props, option) => (
                    <li {...props}>
                      {option.bond_name} ({option.symbol})
                    </li>
                  )}
                />
              )}
            />
          </Box>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 2, mt: 2 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ margin: 0, padding: 0 }}>
              <TypographyLabel title={"Apply Date"} />
              <Controller
                name="apply_date"
                control={control}
                defaultValue={null}
                render={({ field }) => (
                  <DatePicker
                    maxDate={todayDate}
                    minDate={dayjs(MinDaycloseDate)}
                    {...field}
                    sx={{
                      width: "250px",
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
              {errors.apply_date && (
                <Typography color="error" sx={{ fontSize: "12px" }}>
                  {errors.apply_date.message}
                </Typography>
              )}
            </Box>
          </LocalizationProvider>

          <Box sx={{ margin: 0, padding: 0 }}>
            <TypographyLabel title={"Applied Units"} />
            <Controller
              name="applied_units"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ width: "250px" }}
                  size="small"
                  placeholder="Enter Applied Units"
                  error={!!errors.applied_units}
                  helperText={errors.applied_units?.message}
                />
              )}
            />
          </Box>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 2, mt: 2 }}>
          <Box sx={{ margin: 0, padding: 0 }}>
            <TypographyLabel title={"Per Share Value"} />
            <Controller
              name="per_share_value"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ width: "250px" }}
                  size="small"
                  placeholder="Enter Per Share Value"
                  error={!!errors.per_share_value}
                  helperText={errors.per_share_value?.message}
                />
              )}
            />
          </Box>

          <Box sx={{ margin: 0, padding: 0 }}>
            <TypographyLabel title={"Deposit Amount"} />
            <Controller
              name="deposit_amount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ width: "250px" }}
                  InputProps={{ readOnly: true }}
                  size="small"
                  placeholder="Deposit Amount"
                  error={!!errors.deposit_amount}
                  helperText={errors.deposit_amount?.message}
                />
              )}
            />
          </Box>
        </Box>
        <Box sx={{ width: "50px", mt: 3 }}>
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
            Deposit Details
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 2, mt: 2 }}>
          <Box sx={{ width: "250px" }}>
            <TypographyLabel title={"Bank Name"} />
            <Controller
              name="bank"
              control={control}
              render={({ field }) => (
                <Select
                  sx={{ width: "250px" }}
                  {...field}
                  size="small"
                  onChange={(event) => {
                    field.onChange(event.target.value);
                  }}
                  error={!!errors.bank}
                  MenuProps={customMenuProps}
                >
                  {BankOptions?.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
            {errors.bank && (
              <Typography color="error" sx={{ fontSize: "12px" }}>
                {errors.bank.message}
              </Typography>
            )}
          </Box>
          <Box>
            <TypographyLabel title={"Bank Account"} />
            <Controller
              name="deposit_account"
              control={control}
              render={({ field }) => (
                <Select
                  sx={{ width: "250px" }}
                  {...field}
                  size="small"
                  onChange={(event) => {
                    field.onChange(event.target.value);
                  }}
                  error={!!errors.deposit_account}
                  MenuProps={customMenuProps}
                >
                  {accountOptions?.map((option) => (
                    <MenuItem
                      key={option.CURRENT.account_id}
                      value={option.CURRENT.account_id}
                    >
                      {`(${bankInitials}) ${option.CURRENT.account_number}`}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
            {errors.deposit_account && (
              <Typography color="error" sx={{ fontSize: "12px" }}>
                {errors.deposit_account.message}
              </Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "row", gap: 2, mt: 2 }}>
          <Box>
            <TypographyLabel title={"Cheque/Payment ID"} />
            <Controller
              name="cheque_number"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ width: "250px" }}
                  size="small"
                  placeholder="Enter Cheque/Payment ID"
                  error={!!errors.cheque_number}
                  helperText={errors.cheque_number?.message}
                />
              )}
            />
          </Box>
        </Box>
        <Box mt={2}>
          <RoundedButton
            title1="Add Entry"
            onClick1={handleSubmit(handleAddEntry)}
            loading={ipoCreationPending}
          />
        </Box>
      </Box>
    </React.Fragment>
  );
};

export default BondAndDebentureIPOEntry;

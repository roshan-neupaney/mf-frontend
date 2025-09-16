import { useEffect, useState } from "react";
import axios from "axios";
import * as yup from "yup";
import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  MenuItem,
  TextField,
  Typography,
  useTheme,
  Select,
  Button,
  Autocomplete,
} from "@mui/material";

import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TransactionEntryModal from "./TransactionEntryModal";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TransactionDateField from "components/DateField/TransactionDate";

import {
  usePatchBondAndDebentureData,
  useGetBondListData,
  useGetAmortizationMethodData,
} from "services/BondAndDebenture/BondAndDebenture";
import { useGetAllStockBrokerData } from "services/StockBroker/StockBrokerServices";
import { format } from "path";

const validationSchema = yup.object().shape({
  security: yup.string().required("Security is required"),
  type: yup.string().required("Type is required"),
  bond_name: yup.string().required("Bond Name is required"),
  symbol: yup.string().optional(),
  broker_name: yup.string().optional(),
  bond_status: yup.string().required("Bond Status is required"),
  face_value: yup
    .number()
    .required("Face Value is required")
    .positive(" Must be a positive number")
    .typeError("Face Value  Must be a positive number")
    .min(0, " Face Value cannot be negative")
    .nullable(),
  transaction_date: yup
    .mixed()
    .required("Purchase Date is required")
    .nullable(),
  maturity_date: yup.object().required("Maturity Date is required").nullable(),
  bond_issue_date: yup.object().optional().nullable(),
  coupon_frequency: yup
    .string()
    .required("Coupon Frequency is required")
    .nullable(),
  coupon_rate: yup.string().label("Coupon Rate is required"),
  txn_units: yup
    .string()
    .required("Purchase Unit is required")
    .typeError("Purchase Unit must be a number")
    .min(0, "Purchase Unit cannot be negative"),
  txn_price: yup
    .string()
    .required("Purchase Price is required")
    .typeError("Purchase Price must be a number")
    .min(0, "Purchase Price cannot be negative"),
  transaction_method: yup.string().required("Transaction Method is required"),

  auto_booking_for_coupon: yup.boolean(),
  auto_booking_for_amortization: yup.boolean(),
  amortization_method: yup.string().optional().nullable(),
  broker: yup.number().optional().nullable(),
});

export interface Transaction {
  original?: Transaction;
  transaction_method: string;
  txn_date?: any;
  symbol: string;
  txn_units: number;
  txn_price: string;
  broker: number;
}

const BondDebenturePurchaseEntry = () => {
  const theme = useTheme();
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  const {
    handleSubmit,
    setValue,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      security: "debenture",
      type: "trading_securities",
      bond_status: "listed",
      transaction_date: dayjs(),
      transaction_method: "purchase",
      coupon_frequency: "2",
      face_value: null,
      coupon_rate: "",
      txn_units: "",
      txn_price: "",
    },
  });

  const [bondOptions, setBondOptions] = useState([]);
  const [bondData, setBondData] = useState<{ [key: string]: any } | null>(null);
  const [localEntries, setLocalEntries] = useState([]);
  const [brokerOptions, setBrokerOptions] = useState([]);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [submissionBackup, setSubmissionBackup] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [amortizationOptions, setAmortizationOptions] = useState([]);
  const [showTransactions, setShowTransactions] = useState<boolean>(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const disableField = bondData ? true : false;
  const transactionType = watch("transaction_method");

  const { data: StockBrokerList } = useGetAllStockBrokerData();
  const { data: amortizationList } = useGetAmortizationMethodData();
  const { data: bondList, refetch } = useGetBondListData("");
  const {
    mutate: CreateBondDebentureTransaction,
    error: BondDebentureError,
    isSuccess: BondDebentureSuccess,
    isPending: BondDebenturePending,
  } = usePatchBondAndDebentureData();

  useEffect(() => {
    if (bondList?.isSuccess && !BondDebentureSuccess) {
      const options = bondList?.responseData?.data?.map((bond) => ({
        id: bond.id,
        bond_name: bond.bond_name,
        bond_sybmol: bond.symbol,
        bond_status: bond.bond_status,
      }));
      setBondOptions(options);
    }
  }, [bondList, BondDebentureSuccess]);

  useEffect(() => {
    if (
      amortizationList?.isSuccess ||
      amortizationList?.responseData?.length > 0
    ) {
      setValue("amortization_method", amortizationList.responseData[0].value);
      setAmortizationOptions(
        amortizationList.responseData.map((item) => ({
          id: item.value,
          amortization_name: item.key,
        }))
      );
    }
  }, [amortizationList, setValue]);

  useEffect(() => {
    if (StockBrokerList?.isSuccess) {
      setBrokerOptions(
        StockBrokerList.responseData.map((broker) => ({
          broker_id: broker.id,
          broker_code: broker.broker_code,
          broker_name: broker.broker_name,
        }))
      );
    }
  }, [StockBrokerList]);

  const handleLocalSubmit = (data) => {
    const tempData = {
      bond_name: data.bond_name,
      symbol: data.symbol,
      transaction_method: data.transaction_method,
      bond_list_id: Number(
        bondOptions.find((bond) => bond.bond_sybmol === data.symbol)?.id
      ),
      broker: Number(data.broker_name),
      txn_date: dayjs(data.transaction_date).format("YYYY-MM-DD"),
      txn_units: Number(data.txn_units),
      txn_price: Number(data.txn_price),
    };

    setLocalEntries((prev) => [...prev, tempData]);
    setShowTransactions(true);
    reset({
      security: "debenture",
      type: "trading_securities",
      bond_status: "listed",
      transaction_date: dayjs(data.transaction_date).format("YYYY-MM-DD"),
      maturity_date: data.maturity_date,
      bond_issue_date: data.bond_issue_date,
      coupon_frequency: data.coupon_frequency,
      face_value: 1000,
      coupon_rate: data.coupon_rate,
      txn_units: "",
      txn_price: "",
      auto_booking_for_coupon: data.auto_booking_for_coupon,
      auto_booking_for_amortization: data.auto_booking_for_amortization,
      amortization_method: data.amortization_method,
      bond_name: data.bond_name,
      symbol: data.symbol,
      broker_name: data.broker_name,
    });
  };

  const DebentureSubmit = () => {
    setSubmissionBackup(localEntries);

    const payload = localEntries.map(({ broker, ...entry }) => {
      const base = {
        bond: Number(entry.bond_list_id),
        // broker: Number(entry.broker),
        txn_units: Number(entry.txn_units),
        txn_price: Number(entry.txn_price),
        txn_date: dayjs(entry.txn_date).format("YYYY-MM-DD"),
        txn_type: entry.transaction_method,
      };
      if (bondData?.bond_status === "listed") {
        return { ...base, broker: Number(broker) };
      }
      return base;
    });

    CreateBondDebentureTransaction(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setLocalEntries([]);
        reset({});
        setSubmissionBackup(null);

        refetch();
      },
      onError: (error) => {
        console.log("Error in Bond and Debenture Entry:", error);
        if (submissionBackup !== null) {
          setLocalEntries(submissionBackup);
        }
        setSubmissionBackup(null);
        setErrorbarOpen(true);
        refetch();

        if (axios.isAxiosError(error) && error.response) {
          setErrorMsgs(
            error.response.data.details
              ? error.response.data.details[0] ===
                "The transaction limit has been exceeded based on the paid up capital."
                ? "The transaction limit has been exceeded based on the Bond Issue Size"
                : error.response.data.details[0]
              : error.response.data.non_field_errors
              ? error.response.data.non_field_errors[0]
              : error.response.data.txn_date
              ? "Enter the Purchase Date."
              : error.response.data.maturity_date
              ? "Enter the Maturity Date."
              : error.response.data.broker
              ? "Broker field may not be null."
              : error.response.data.issue_date
              ? "Bond Allotment Date is required."
              : error.response.data.amortization_method
              ? "Amortization Method is required."
              : error.response.data.auto_book_coupon
              ? `Auto Booking Coupon : ${error.response.data.auto_book_coupon}`
              : error.response.data.auto_book_amortization
              ? `Auto Booking Amortization : ${error.response.data.auto_book_amortization}`
              : // : error.response.data.bond_entries[0].txn_price
              // ? `Purchase Price : ${error.response.data.bond_entries[0].txn_price[0]}`
              error.response.data.bond_entries
              ? error.response.data.bond_entries[0].details[0]
              : error.response.data.responseData[0].bond
              ? `Bond Symbol : ${error.response.data.responseData[0].bond}`
              : "Error in Submitting Bond and Debenture Entry."
          );
        } else {
          setErrorMsgs("Error in Submitting Bond and Debenture Entry.");
        }
      },
    });
  };

  const handleChangeBondName = (event, value) => {
    if (value) {
      const selectedBond = bondList?.responseData?.data?.find(
        (bond) => bond.bond_name === value.bond_name
      );

      if (selectedBond) {
        setBondData(selectedBond);

        setValue("symbol", selectedBond.symbol);
        setValue("bond_name", selectedBond.bond_name);
        setValue("security", selectedBond.security);
        setValue("type", selectedBond.type);
        setValue("bond_status", selectedBond.bond_status);
        setValue("face_value", selectedBond.face_value);
        setValue("coupon_frequency", selectedBond.coupon_frequency);
        setValue("coupon_rate", selectedBond.coupon_rate);
        setValue("maturity_date", dayjs(selectedBond.maturity_date));
        setValue("bond_issue_date", dayjs(selectedBond.issue_date));
        setValue("auto_booking_for_coupon", selectedBond.auto_book_coupon);
        setValue(
          "auto_booking_for_amortization",
          selectedBond.auto_book_amortization
        );
        setValue("amortization_method", amortizationList.responseData[0].value);
      }
    }
  };

  useEffect(() => {
    if (BondDebentureSuccess) {
      setSnackbarOpen(true);

      reset({
        security: "debenture",
        type: "trading_securities",
        bond_status: "listed",
        transaction_date: dayjs(),
        maturity_date: null,
        bond_issue_date: null,
        coupon_frequency: "2",
        face_value: 1000,
        coupon_rate: "10",
        txn_units: "",
        txn_price: "",
        auto_booking_for_coupon: false,
        auto_booking_for_amortization: false,
        amortization_method: "",
        broker_name: "",
        bond_name: "",
        symbol: "",
      });
      setBondData(null);
      setBondOptions([]);

      refetch();
    }
  }, [BondDebentureSuccess, reset, refetch]);

  return (
    <>
      {snackbarOpen && (
        <SuccessBar
          snackbarOpen={snackbarOpen}
          message={"Successfully Submitted!"}
          setSnackbarOpen={setSnackbarOpen}
        />
      )}

      {BondDebentureError && (
        <ErrorBar
          snackbarOpen={errorbarOpen}
          message={errorMsgs}
          setSnackbarOpen={setErrorbarOpen}
        />
      )}

      <Box
        sx={{ width: { md: "80%", lg:"70%" } }}
        component="form"
        onSubmit={handleSubmit(handleLocalSubmit)}
      >
        <Box sx={{ width: "50px", mt: 2 }}>
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            Transaction Details
          </Typography>
        </Box>
        <Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(1, 1fr)",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              alignItems: "center",
              gap: 1.5,
              mt: 2,
            }}
          >
            <Box>
              <TransactionDateField
                control={control}
                dateLabel1="Transaction Date"
              />
            </Box>

            <Box sx={{}}>
              <TypographyLabel title="Transaction Type" />
              <Controller
                name="transaction_method"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    renderValue={(value) => (
                      <Typography
                        sx={{
                          color:
                            value === "purchase"
                              ? "green"
                              : theme.palette.error.main,
                        }}
                      >
                        {value === "purchase" ? "Purchase" : "Sell"}
                      </Typography>
                    )}
                    size="small"
                    fullWidth
                    error={!!errors.transaction_method}
                    sx={{
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor:
                          transactionType === "purchase"
                            ? "green"
                            : theme.palette.error.main,
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor:
                          transactionType === "purchase"
                            ? "green"
                            : theme.palette.error.main,
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor:
                          transactionType === "purchase"
                            ? "green"
                            : theme.palette.error.main,
                      },
                    }}
                  >
                    <MenuItem sx={{ color: "green" }} value="purchase">
                      Purchase
                    </MenuItem>
                    <MenuItem
                      sx={{ color: theme.palette.error.main }}
                      value="sell"
                    >
                      Sell
                    </MenuItem>
                  </Select>
                )}
              />
              {errors.transaction_method && (
                <Typography color="error" sx={{ fontSize: "12px" }}>
                  {errors.transaction_method.message}
                </Typography>
              )}
            </Box>

            <Box sx={{}}>
              <TypographyLabel title={"Bond Symbol"} />
              <Controller
                name="symbol"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    freeSolo
                    size="small"
                    options={bondOptions}
                    getOptionLabel={(option) => `${option.bond_sybmol}` || ""}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        error={!!errors.symbol}
                        helperText={errors.symbol?.message}
                      />
                    )}
                    onInputChange={(_, inputValue) => {
                      field.onChange(inputValue);
                    }}
                    onChange={(_, data) => {
                      handleChangeBondName(_, data);
                      field.onChange(data?.bond_sybmol || "");
                      if (typeof data === "string" || data === null) {
                        field.onChange(data);
                      } else {
                        field.onChange(data?.bond_sybmol || "");
                      }
                    }}
                  />
                )}
              />
              {errors.type && (
                <Typography color="error">{errors.type.message}</Typography>
              )}
            </Box>

            {bondData && bondData?.bond_status === "listed" && (
              <Box sx={{}}>
                <TypographyLabel title="Broker Name" />
                <Controller
                  name="broker_name"
                  control={control}
                  defaultValue=""
                  render={({ field: { onChange } }) => (
                    <Autocomplete
                      // {...field}
                      size="small"
                      options={brokerOptions}
                      getOptionLabel={(option) =>
                        `${option.broker_name}(${option.broker_code})`
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          error={!!errors.broker_name}
                          helperText={errors.broker_name?.message}
                        />
                      )}
                      onChange={(_, data) =>
                        onChange(data ? data.broker_id : "")
                      }
                    />
                  )}
                />
              </Box>
            )}

            <Box sx={{}}>
              <TypographyLabel title={"Units"} />
              <Controller
                name="txn_units"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    sx={{ width: "100%" }}
                    size="small"
                    placeholder="i.e. 500"
                    // error={!!errors.txn_units}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                        field.onChange(value);
                      }
                    }}
                    error={!!errors.txn_units || Number(field.value) < 0}
                    helperText={
                      errors.txn_units?.message?.toString() ||
                      (Number(field.value) < 0
                        ? "Negative value is not acceptable"
                        : "")
                    }
                  />
                )}
              />
            </Box>

            <Box sx={{}}>
              <TypographyLabel title={"Rate"} />
              <Controller
                name="txn_price"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    sx={{ width: "100%" }}
                    size="small"
                    placeholder="i.e. 1000"
                    onChange={(e) => {
                      const value = e.target.value;
                      field.onChange(value);
                    }}
                    error={!!errors.txn_price || Number(field.value) < 0}
                    helperText={
                      errors.txn_price?.message?.toString() ||
                      (Number(field.value) < 0
                        ? "Negative value is not acceptable"
                        : "")
                    }
                  />
                )}
              />
            </Box>

            <Box sx={{}}>
              <TypographyLabel title={"Face Value"} />
              <Controller
                name="face_value"
                control={control}
                render={({ field }) => (
                  <TextField
                    disabled={disableField}
                    {...field}
                    sx={{
                      width: "100%",
                      "& .Mui-disabled": {
                        bgcolor: theme.palette.grey[100],
                        fontWeight: 500,
                      },
                    }}
                    size="small"
                    placeholder="i.e. 1000"
                    // error={!!errors.face_value}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                        field.onChange(value);
                      }
                    }}
                    error={!!errors.face_value || Number(field.value) < 0}
                    helperText={
                      errors.face_value?.message?.toString() ||
                      (Number(field.value) < 0
                        ? "Negative value is not acceptable"
                        : "")
                    }
                  />
                )}
              />
            </Box>

            <Box sx={{}}>
              <TypographyLabel title="Bond Name" />

              <Controller
                name="bond_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    sx={{
                      width: "100%",
                      "& .Mui-disabled": {
                        bgcolor: theme.palette.grey[100],
                        fontWeight: 500,
                      },
                    }}
                    disabled={disableField}
                    {...field}
                    size="small"
                  />
                )}
              />
            </Box>

            <Box sx={{}}>
              <TypographyLabel title={"Security"} />
              <Controller
                name="security"
                defaultValue="debenture"
                control={control}
                render={({ field }) => (
                  <Select
                    sx={{
                      fontSize: 14,
                      "& .Mui-disabled": {
                        bgcolor: theme.palette.grey[100],
                        fontWeight: 500,
                      },
                      "& .MuiSvgIcon-root ": {},
                    }}
                    disabled={disableField}
                    {...field}
                    size="small"
                    fullWidth
                  >
                    <MenuItem sx={{ fontSize: 14 }} value="debenture">
                      Corporate Debentures
                    </MenuItem>
                    <MenuItem sx={{ fontSize: 14 }} value="bond">
                      Government Bonds
                    </MenuItem>
                  </Select>
                )}
              />
              {errors.type && (
                <Typography color="error">{errors.type.message}</Typography>
              )}
            </Box>

            <Box sx={{}}>
              <TypographyLabel title={"Type"} />
              <Controller
                name="type"
                defaultValue="trading_securities"
                control={control}
                render={({ field }) => (
                  <Select
                    sx={{
                      fontSize: 14,
                      "& .Mui-disabled": {
                        bgcolor: theme.palette.grey[100],
                        fontWeight: 500,
                      },
                    }}
                    disabled={disableField}
                    {...field}
                    size="small"
                    fullWidth
                  >
                    <MenuItem sx={{ fontSize: 14 }} value="trading_securities">
                      Trading Securities
                    </MenuItem>
                    <MenuItem sx={{ fontSize: 14 }} value="held_to_maturity">
                      Held To Maturity
                    </MenuItem>
                  </Select>
                )}
              />
              {errors.type && (
                <Typography color="error">{errors.type.message}</Typography>
              )}
            </Box>

            <Box sx={{}}>
              <TypographyLabel title={"Coupon Rate (In %)"} />
              <Controller
                name="coupon_rate"
                control={control}
                render={({ field }) => (
                  <TextField
                    disabled={disableField}
                    {...field}
                    sx={{
                      width: "100%",
                      "& .Mui-disabled": {
                        bgcolor: theme.palette.grey[100],
                        fontWeight: 500,
                      },
                    }}
                    // value={field.value}
                    size="small"
                    placeholder="i.e. 10"
                    onChange={(e) => {
                      const value = e.target.value;
                      field.onChange(value);
                    }}
                    error={!!errors.coupon_rate || Number(field.value) < 0}
                    helperText={
                      errors.coupon_rate?.message?.toString() ||
                      (Number(field.value) < 0
                        ? "Negative value is not acceptable"
                        : "")
                    }
                  />
                )}
              />
            </Box>

            <Box sx={{}}>
              <TypographyLabel title={"Coupon Frequency"} />
              <Controller
                name="coupon_frequency"
                defaultValue="12"
                control={control}
                render={({ field }) => (
                  <Select
                    sx={{
                      fontSize: 14,
                      width: "100%",
                      "& .Mui-disabled": {
                        bgcolor: theme.palette.grey[100],
                        fontWeight: 500,
                      },
                    }}
                    disabled={disableField}
                    {...field}
                    size="small"
                  >
                    <MenuItem sx={{ fontSize: 14 }} value="12">
                      Monthly
                    </MenuItem>
                    <MenuItem sx={{ fontSize: 14 }} value="3">
                      Quarterly
                    </MenuItem>
                    <MenuItem sx={{ fontSize: 14 }} value="2">
                      Semi Annually
                    </MenuItem>
                    <MenuItem sx={{ fontSize: 14 }} value="1">
                      Annually
                    </MenuItem>
                  </Select>
                )}
              />
            </Box>

            <Box sx={{}}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <TypographyLabel title="Bond Issue Date" />
                <Controller
                  name="bond_issue_date"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      disabled={disableField}
                      {...field}
                      sx={{
                        width: "100%",
                        "& .MuiSvgIcon-root": {
                          width: "16px",
                          height: "16px",
                        },
                        "& .Mui-disabled": {
                          bgcolor: theme.palette.grey[100],
                          fontWeight: 500,
                        },
                      }}
                      slotProps={{ textField: { size: "small" } }}
                      value={field.value}
                      onChange={(date) => field.onChange(date)}
                      // minDate={dayjs(allotmentDate)}
                    />
                  )}
                />
              </LocalizationProvider>
            </Box>

            <Box sx={{}}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <TypographyLabel title="Maturity Date" />
                <Controller
                  name="maturity_date"
                  control={control}
                  rules={{
                    required: {
                      value: true,
                      message: "Start date is required",
                    },
                  }}
                  render={({ field }) => (
                    <DatePicker
                      disabled={disableField}
                      {...field}
                      sx={{
                        width: "100%",
                        "& .MuiSvgIcon-root": {
                          width: "16px",
                          height: "16px",
                        },
                        "& .Mui-disabled": {
                          bgcolor: theme.palette.grey[100],
                          fontWeight: 500,
                        },
                      }}
                      slotProps={{ textField: { size: "small" } }}
                      value={field.value}
                      onChange={(date) => field.onChange(date)}
                      // minDate={dayjs(dayCloseNAVDate ? dayCloseNAVDate : allotmentDate)}
                    />
                  )}
                />
              </LocalizationProvider>
            </Box>
          </Box>

          <Box sx={{ mt: 1 }}>
            {/* <Box sx={{ display: "flex", flexDirection: "column", gap: 0 }}>
              <Box sx={{ width: "max-content" }}>
                <FormControl sx={{ height: "25px" }}>
                  <Controller
                    name="auto_booking_for_coupon"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        sx={{}}
                        control={
                          <Checkbox
                            sx={{ "& .MuiSvgIcon-root": { fontSize: 18 } }}
                            {...field}
                            checked={field.value}
                          />
                        }
                        label={
                          <Typography variant="body2">
                            Enable auto-booking for coupon payment
                          </Typography>
                        }
                        labelPlacement="end"
                      />
                    )}
                  />
                </FormControl>
              </Box>

              <Box sx={{ width: "max-content" }}>
                <FormControl sx={{ height: "30px" }}>
                  <Controller
                    name="auto_booking_for_amortization"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            sx={{ "& .MuiSvgIcon-root": { fontSize: 18 } }}
                            {...field}
                            checked={field.value}
                          />
                        }
                        label={
                          <Typography variant="body2">
                            Enable auto-booking for amortization
                          </Typography>
                        }
                        labelPlacement="end"
                      />
                    )}
                  />
                </FormControl>
              </Box>
            </Box>

            {checkAmortization === true ? (
              <Box sx={{ width: "50%", mt: 2 }}>
                <TypographyLabel title="Amortization Method" />
                <Controller
                  name="amortization_method"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <Autocomplete
                      size="small"
                      options={amortizationOptions}
                      value={
                        amortizationOptions.find(
                          (option) => option.id === value
                        ) || null
                      }
                      // disabled={disableField}
                      getOptionLabel={(option) => option.amortization_name}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          error={!!errors.amortization_method}
                          helperText={errors.amortization_method?.message}
                        />
                      )}
                      onChange={(_, data) => onChange(data ? data.id : "")}
                    />
                  )}
                />
              </Box>
            ) : null}

            <Box sx={{ display: "flex", color: "#9E9E9E", mt: 1 }}>
              <ErrorIcon sx={{ fontSize: "0.9rem", marginTop: "2px" }} />
              <Typography sx={{ fontSize: "12px" }}>
                This entry cannot be updated
              </Typography>
            </Box> */}
            <Button
              variant="contained"
              sx={{
                width: "fit-content",
                borderRadius: "100px",
                padding: "6px 24px",
                fontSize: "14px",
                fontWeight: 600,
                lineHeight: "20px",
                mt: 2,
                backgroundColor: theme.palette.secondary.main,
                "&:hover": {
                  bgcolor: theme.palette.primary.main,
                },
              }}
              onClick={handleSubmit(handleLocalSubmit)}
            >
              Add Debenture
            </Button>
          </Box>

          <TransactionEntryModal
            bondOptions={bondOptions}
            localEntries={localEntries}
            brokerOptions={brokerOptions}
            setLocalEntries={setLocalEntries}
            showTransactions={showTransactions}
            selectedTransaction={selectedTransaction}
            setSelectedTransaction={setSelectedTransaction}
          />

          {localEntries.length > 0 && (
            <RoundedButton
              title1={`Complete Entry (${localEntries.length})`}
              onClick1={DebentureSubmit}
              loading={BondDebenturePending}
            />
          )}
        </Box>
      </Box>
    </>
  );
};

export default BondDebenturePurchaseEntry;

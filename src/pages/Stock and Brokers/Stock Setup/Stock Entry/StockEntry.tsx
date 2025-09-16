import React, { useState, useEffect } from "react";
import axios from "axios";
import * as yup from "yup";
import dayjs, { Dayjs } from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  TextField,
  useTheme,
  Typography,
  FormControl,
  FormControlLabel,
  Checkbox,
  Autocomplete,
  Select,
  MenuItem,
} from "@mui/material";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DateField from "components/DateFilter/DateField";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { useGetAllSectorData } from "services/SectorData/SectorDataServices";
import { usePostCreateStock } from "services/Stock Mapping/StockMappingService";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

export interface Data {
  symbol: string;
  stock_name: string;
  sector: string;
  stock_description: string;
  price_per_share: number;
  face_value: number;
  stock_paid_up_capital: number;
  is_stock_listed: boolean;
  security_type: string;
  txn_scheme_limit: number;
  txn_paid_up_limit: number;
  scheme_type: string;
  startDate: Dayjs;
}

const shareTypeOptions = [
  { label: "Equity Shares", id: 1, value: "equity_shares" },
  { label: "Mutual Funds", id: 2, value: "mutual_funds" },
  { label: "Preference Shares", id: 3, value: "preference_shares" },
];

const schema = yup
  .object({
    symbol: yup.string().required().label("Symbol"),
    stock_name: yup.string().required().label("Stock Name"),
    sector_name: yup.string().label("Sector Name"),
    sector: yup.string().required().label("Sector"),
    // stock_description: yup.string().required().label("Stock Description"),
    security_type: yup.string(),
    scheme_type: yup
      .string()
      .when(["security_type"], ([security_type], schema) => {
        if (security_type === "mutual_funds") {
          return schema.required("Scheme Type is Required.");
        }
      })
      .optional(),
    startDate: yup
      .mixed()
      .when(["scheme_type"], ([scheme_type], schema) => {
        if (scheme_type === "close_ended") {
          return schema.required("Maturity Date is Required.");
        }
      })
      .optional(),
    price_per_share: yup
      .number()
      .required()
      .label("Price Per Share")
      .min(0, "Price Per Share cannot be negative")
      .typeError("Price Per Share must be a number"),
    face_value: yup
      .number()
      .required()
      .label("Face value")
      .min(0, "Face value cannot be negative")
      .typeError("Face value must be a number"),
    stock_paid_up_capital: yup
      .string()
      .required()
      .typeError("Stock Paid Up Capital must be a number")
      .min(0, "Stock Paid Up Capital cannot be negative")
      .label("Stock Paid Up Capital"),
    is_stock_listed: yup.boolean().required().label("Is Stock Listed"),
    txn_scheme_limit: yup
      .number()
      .required()
      .typeError("Transaction Scheme Type Limit must be a number")
      .min(0, "Transaction Scheme Size Limit cannot be negative")
      .label("Transaction Scheme Size Limit"),
    txn_paid_up_limit: yup
      .number()
      .required()
      .typeError("Transaction Paid Up Capital Limit must be a number")
      .min(0, "Transaction Paid Up Capital Limit cannot be negative.")
      .label("Transaction Paid Up Capital Limit"),
  })
  .required();

export default function StockEntry() {
  const theme = useTheme();
  const {
    handleSubmit,
    reset,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<Data>({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      symbol: "",
      stock_name: "",
      stock_description: "",
      face_value: 100,
      price_per_share: 0,
      stock_paid_up_capital: 0,
      is_stock_listed: true,
      security_type: "equity_shares",
      scheme_type: "close_ended",
      txn_scheme_limit: 0,
      txn_paid_up_limit: 0,
      startDate: dayjs(),
    },
  });

  const [sectorOptions, setSectorOptions] = useState([]);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [originalSectorOptions, setOriginalSectorOptions] = useState([]);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);

  const { data: stockData } = useGetAllSectorData();

  const { mutate: CreateStock, isPending: CreateStockPending } =
    usePostCreateStock();

  const faceValue = watch("face_value");
  const schemeType = watch("scheme_type");
  const SecurityType = watch("security_type");
  const perShareValue = watch("price_per_share");

  useEffect(() => {
    const calculatedStockPaidUpCapital =
      (faceValue || 0) * (perShareValue || 0);
    setValue("stock_paid_up_capital", calculatedStockPaidUpCapital);
  }, [faceValue, perShareValue, setValue]);

  const onSubmit = (data: Data) => {
    const tempData = {
      symbol: data.symbol,
      security_type: data.security_type ?? "",
      sector: data.sector,
      stock_description: data.stock_description,
      face_value: data.face_value,
      price_per_share: data.price_per_share,
      stock_paid_up_capital: data.stock_paid_up_capital,
      is_stock_listed: data.is_stock_listed,
      stock_name: data.stock_name,
      txn_scheme_limit: String(data.txn_scheme_limit),
      txn_paid_up_limit: String(data.txn_paid_up_limit),
    };

    const openEndTempData = {
      ...tempData,
      scheme_type: data.scheme_type,
    };

    const closeEndTempData = {
      ...tempData,
      scheme_type: data.scheme_type,
      maturity_date: data?.startDate?.format("YYYY-MM-DD"),
    };

    const payloadData =
      SecurityType !== "mutual_funds"
        ? tempData
        : schemeType === "open_ended"
        ? openEndTempData
        : closeEndTempData;

    CreateStock(payloadData, {
      onSuccess: () => {
        setErrorMsgs(null);
        setSuccessMsgs("Stock Entry has been submitted successfully.");
        setSnackbarSuccessOpen(true);
        reset();
      },
      onError: (error) => {
        setSuccessMsgs("");
        setErrorMsgs(
          axios.isAxiosError(error) && error.response
            ? error.response.data.symbol &&
              error.response.data.symbol.length > 0
              ? `Symbol: ${error.response.data.symbol[0]}`
              : error.response.data.security_type &&
                error.response.data.security_type.length > 0
              ? `Security Type: ${error.response.data.security_type[0]}`
              : error.response.data.face_value &&
                error.response.data.face_value.length > 0
              ? `Face Value: ${error.response.data.face_value[0]}`
              : error.response.data.price_per_share &&
                error.response.data.price_per_share.length > 0
              ? `Number of Share: ${error.response.data.price_per_share[0]}`
              : error.response.data.stock_description &&
                error.response.data.stock_description.length > 0
              ? `Stock Description: ${error.response.data.stock_description[0]}`
              : error.response.data.stock_name &&
                error.response.data.stock_name.length > 0
              ? `Stock Name: ${error.response.data.stock_name[0]}`
              : "Unknown error occurred."
            : "Network error occurred."
        );
        setSnackbarErrorOpen(true);
      },
    });
  };

  useEffect(() => {
    if (stockData?.isSuccess) {
      const options = stockData.responseData.map((sector: any) => ({
        sector_id: sector.id,
        sector_name: sector.name,
        sector_code: sector.code,
      }));

      setOriginalSectorOptions(options);
      setSectorOptions(options);
    }
  }, [stockData]);

  useEffect(() => {
    if (
      SecurityType === "equity_shares" ||
      SecurityType === "preference_shares"
    ) {
      const filteredEquityShare = originalSectorOptions.filter(
        (option) => option.sector_name !== "Mutual Fund"
      );

      setSectorOptions(filteredEquityShare);
    } else if (SecurityType === "mutual_funds") {
      const filterMutualFunds = originalSectorOptions.filter(
        (option) => option.sector_name === "Mutual Fund"
      );

      setSectorOptions(filterMutualFunds);
    } else {
      setSectorOptions(originalSectorOptions);
    }
  }, [SecurityType, originalSectorOptions]);

  return (
    <React.Fragment>
      <Box
        sx={{
          paddingTop: 1,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: { xs: "50%", md: "60%", lg: "80%", xl: "70%" },
        }}
        component="form"
        onSubmit={handleSubmit(onSubmit)}
      >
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
          Stock Definition
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            width: "100%",
          }}
        >
          <Box>
            <TypographyLabel title="Stock Symbol" />
            <Controller
              name="symbol"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="Please Enter Symbol"
                  error={!!errors.symbol}
                  helperText={errors.symbol?.message}
                />
              )}
            />
          </Box>

          <Box>
            <TypographyLabel title="Stock Name" />
            <Controller
              name="stock_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="Please Enter Stock Name"
                  error={!!errors.stock_name}
                  helperText={errors.stock_name?.message}
                />
              )}
            />
          </Box>

          <Box sx={{}}>
            <TypographyLabel title="Security Type" />
            <Controller
              name="security_type"
              control={control}
              render={({ field }) => (
                <Select
                  sx={{ width: "100%" }}
                  size="small"
                  {...field}
                  value={field.value || ""}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  {shareTypeOptions.map((option) => (
                    <MenuItem key={option.id} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </Box>

          <Box>
            <TypographyLabel title="Sector" />
            <Controller
              name="sector"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  size="small"
                  options={sectorOptions}
                  getOptionLabel={(option) => option.sector_name}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      error={!!errors.sector}
                      helperText={errors.sector?.message}
                    />
                  )}
                  onChange={(_, data) =>
                    field.onChange(data ? data.sector_id : "")
                  }
                />
              )}
            />
          </Box>

          {SecurityType === "mutual_funds" && (
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ width: "100%" }}>
                <TypographyLabel title="Scheme Type" />
                <Controller
                  name="scheme_type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      sx={{ width: "100%" }}
                      size="small"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    >
                      <MenuItem value={"open_ended"}>Open Ended</MenuItem>
                      <MenuItem value={"close_ended"}>Close Ended</MenuItem>
                    </Select>
                  )}
                />
              </Box>
            </Box>
          )}

          {SecurityType === "mutual_funds" && schemeType === "close_ended" && (
            <Box sx={{ width: "100%" }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <TypographyLabel title="Maturity Date" />
                <Controller
                  name="startDate"
                  control={control}
                  render={({ field }) => (
                    <MobileDatePicker
                      {...field}
                      format="YYYY-MM-DD"
                      slotProps={{ textField: { size: "small" } }}
                      sx={{
                        width: "100%",
                        "& .MuiSvgIcon-root": {
                          width: "16px",
                          height: "16px",
                        },
                      }}
                    />
                  )}
                />
              </LocalizationProvider>
            </Box>
          )}

          <Box>
            <TypographyLabel title="Face Value" />
            <Controller
              name="face_value"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="Please Enter Face value"
                  error={!!errors.face_value}
                  helperText={errors.face_value?.message}
                />
              )}
            />
          </Box>

          <Box>
            <TypographyLabel title="Number of Share" />
            <Controller
              name="price_per_share"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="Please Enter Price Per Share"
                  error={!!errors.price_per_share}
                  helperText={errors.price_per_share?.message}
                />
              )}
            />
          </Box>

          <Box>
            <TypographyLabel title="Paid Up Capital" />
            <Controller
              name="stock_paid_up_capital"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="Please Enter Stock Paid Up Capital"
                  error={!!errors.stock_paid_up_capital}
                  helperText={errors.stock_paid_up_capital?.message}
                  disabled
                  // defaultValue="Disabled"
                  InputProps={{
                    readOnly: true,
                  }}
                />
              )}
            />
          </Box>

          <Box sx={{}}>
            <TypographyLabel title="Stock Transaction Limit ( Scheme Size %)" />
            <Controller
              name="txn_scheme_limit"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="5.00"
                  error={!!errors.txn_scheme_limit}
                  helperText={errors.txn_scheme_limit?.message}
                />
              )}
            />
          </Box>

          <Box sx={{}}>
            <TypographyLabel title="Stock Transaction Limit (Paid Up Capital %)" />
            <Controller
              name="txn_paid_up_limit"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="3.00"
                  error={!!errors.txn_paid_up_limit}
                  helperText={errors.txn_paid_up_limit?.message}
                />
              )}
            />
          </Box>

          <Box>
            <TypographyLabel title="Stock Description" />
            <Controller
              name="stock_description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  size="small"
                  fullWidth
                  multiline
                  minRows={1}
                  placeholder="Please Enter Stock Description"
                  error={!!errors.stock_description}
                  helperText={errors.stock_description?.message}
                />
              )}
            />
          </Box>
        </Box>
        <Box sx={{ mt: 1 }}>
          <Typography
            sx={{
              mb: 1,
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            Stock Details
          </Typography>
          <FormControl>
            <Controller
              name="is_stock_listed"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox {...field} checked={field.value} />}
                  label="Is this stock listed?"
                  labelPlacement="end"
                />
              )}
            />
          </FormControl>
        </Box>

        <Box>
          <RoundedButton
            title1="Add Stock"
            onClick1={handleSubmit(onSubmit)}
            loading={CreateStockPending}
          />
        </Box>
      </Box>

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
    </React.Fragment>
  );
}

import React, { useEffect, useState } from "react";
import axios from "axios";
import * as yup from "yup";
import { Dayjs } from "dayjs";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Box,
  TextField,
  Button,
  useTheme,
  Select,
  MenuItem,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Checkbox,
  Typography,
  Autocomplete,
  FormHelperText,
} from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import {
  useGetAmortizationMethodData,
  usePostBondEntryList
} from "services/BondAndDebenture/BondAndDebenture";

type BONDFields = {
  symbol: string;
  bond_name: string;
  security_type: string;
  face_value: string;
  issue_size: string;
  bond_status: string;
  coupon_rate: string;
  type: string;
  issue_size_percentage: string;
  startDate: Dayjs;
  endDate: Dayjs;
  mf_scheme_size_percentage: string;
  amortization_method: string;
  auto_booking_for_coupon: boolean;
  auto_booking_for_amortization: boolean;
};

const securityTypeOptions = [
  { label: "Corporate Debentures", id: 1, value: "debenture" },
  { label: "Government Bonds", id: 2, value: "bond" },
];

const BondStatusOptions = [
  { label: "Listed", id: 1, value: "listed" },
  { label: "Unlisted", id: 2, value: "unlisted" },
];

const SecuiritTypeOptions = [
  { label: "Trading Securities", id: 1, value: "trading_securities" },
  { label: "Held to Maturity", id: 2, value: "held_to_maturity" },
];

const schema = yup
  .object({
    symbol: yup.string().required("Symbol is required").optional(),
    bond_name: yup.string().required("Bond Name is required").optional(),
    security_type: yup
      .string()
      .required("Security Type is required")
      .optional(),
    face_value: yup
      .string()
      .required("Face value is required")
      .optional()
      .typeError("Face value must be a number")
      .min(0, "Face value cannot be negative"),
    issue_size: yup
      .string()
      .required("Issue Size is required")
      .optional()
      .typeError("Issue Size must be number")
      .min(0, "Issue Size cannot be negative"),
    bond_status: yup.string().required("Bond Status is required").optional(),
    startDate: yup.mixed().required("Allotment Date is required").optional(),
    endDate: yup.mixed().required("Maturity Date is required").optional(),
    coupon_rate: yup
      .string()
      .required()
      .label("Coupon Rate")
      .typeError("Coupon Rate is must be a number")
      .min(0, "Coupon Rate must be a number"),
    type: yup.string().required("Type is required").optional(),
    issue_size_percentage: yup
      .string()
      .required()
      .label("Issue Size ( % )")
      .typeError("Issue Size must be a number")
      .min(0, "Issue Size cannot be negative"),
    mf_scheme_size_percentage: yup
      .string()
      .required()
      .label("MF Scheme Size ( % )")
      .typeError("MF Scheme Size must be a number")
      .min(0, "Issue Size cannot be negative"),
    auto_booking_for_coupon: yup.boolean(),
    auto_booking_for_amortization: yup.boolean(),
    amortization_method: yup.string().optional().nullable(),
  })
  .required();

const BondEntry = () => {
  const theme = useTheme();
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [amortizationOptions, setAmortizationOptions] = useState([]);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);

  const { data: amortizationList } = useGetAmortizationMethodData();

  const { mutate: postBondEntryList, isPending } = usePostBondEntryList();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      symbol: "",
      bond_name: "",
      security_type: "debenture",
      face_value: "",
      issue_size: "",
      bond_status: "listed",
      startDate: null,
      endDate: null,
      coupon_rate: "",
      type: "trading_securities",
      issue_size_percentage: "",
      mf_scheme_size_percentage: "",
      auto_booking_for_amortization: false,
      auto_booking_for_coupon: false,
      amortization_method: null,
    },
    resolver: yupResolver<any>(schema),
  });

  const checkAmortization = watch("auto_booking_for_amortization");
  const BondType = watch("type");

  useEffect(() => {
    if (
      amortizationList?.isSuccess ||
      amortizationList?.responseData?.length > 0
    ) {
      setValue(
        "amortization_method",
        amortizationList?.responseData[0].value
        // data.amortization_method ?? amortizationList?.responseData[0].value
      );
      setAmortizationOptions(
        amortizationList.responseData.map((item) => ({
          id: item.value,
          amortization_name: item.key,
        }))
      );
    }
  }, [amortizationList, setValue]);

  useEffect(() => {
    if (BondType === "held_to_maturity") {
      setValue("auto_booking_for_coupon", true);
      setValue("auto_booking_for_amortization", true);
    }
    if (BondType === "trading_securities") {
      setValue("auto_booking_for_coupon", false);
      setValue("auto_booking_for_amortization", false);
    }
  }, [BondType, setValue]);

  const handleSave = (formValues: BONDFields) => {
    const payload = {
      bond_name: formValues.bond_name,
      bond_status: formValues.bond_status,
      coupon_rate: formValues.coupon_rate,
      face_value: parseFloat(formValues.face_value).toFixed(2),
      issue_units: formValues.issue_size,
      type: formValues.type,
      symbol: formValues.symbol,
      security: formValues.security_type,
      issue_date: formValues.startDate.format("YYYY-MM-DD"),
      maturity_date: formValues.endDate.format("YYYY-MM-DD"),
      txn_scheme_limit: formValues.mf_scheme_size_percentage,
      issue_size_percentage: formValues.issue_size_percentage,
      auto_book_coupon: formValues.auto_booking_for_coupon,
      auto_book_amortization: formValues.auto_booking_for_amortization,
      amortization_method: formValues.amortization_method,
    };

    postBondEntryList(payload, {
      onSuccess: () => {
        setSuccessMsgs("Bond Successfully Created.");
        setSnackbarSuccessOpen(true);
        reset();
      },
      onError: (error) => {
        setSnackbarErrorOpen(true);

        if (axios.isAxiosError(error) && error.response) {
          setErrorMsgs(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.issue_units
              ? `Issue Size : ${error.response.data.issue_units[0]}`
              : "Error creating Bond Setup!"
          );
        } else {
          setErrorMsgs("Error creating Bond Setup!");
        }
      },
    });
  };

  const getErrorMessage = (error: any): string | undefined => {
    if (typeof error === "string") return error;
    if (error && typeof error.message === "string") return error.message;
    return undefined;
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mt: 3,
          mb: 1.5,
        }}
      >
        <HeaderDesc title="Bond Entry Details" />
      </Box>

      <Box component="form" onSubmit={handleSubmit(handleSave)}>
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: "repeat(3, 1fr)",
          }}
        >
          <Box>
            <TypographyLabel title="Bond Symbol" />
            <Controller
              name="symbol"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                //   label="Symbol"
                placeholder="Bond Symbol"
                  error={!!errors.symbol}
                  helperText={getErrorMessage(errors.symbol)}
                />
              )}
            />
          </Box>

          <Box>
            <TypographyLabel title="Bond Name" />
            <Controller
              name="bond_name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  size="small"
                  fullWidth
                //   label="Bond Name"
                placeholder="Bond Name"
                  error={!!errors.bond_name}
                  helperText={getErrorMessage(errors.bond_name)}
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
                  {securityTypeOptions.map((option) => (
                    <MenuItem key={option.id} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </Box>

          <Box sx={{}}>
            <TypographyLabel title="Face Value" />
            <Controller
              name="face_value"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ width: "100%" }}
                  size="small"
                  placeholder="Please Enter Face value"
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

          <Box>
            <TypographyLabel title="Issue Size" />
            <Controller
              name="issue_size"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{}}
                  size="small"
                  fullWidth
                //   label="Issue Size"
                placeholder="Issue Size"
                  // error={!!errors.issue_size}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                      field.onChange(value);
                    }
                  }}
                  error={!!errors.issue_size || Number(field.value) < 0}
                  helperText={
                    errors.issue_size?.message?.toString() ||
                    (Number(field.value) < 0
                      ? "Negative value is not acceptable"
                      : "")
                  }
                />
              )}
            />
          </Box>

          <Box sx={{}}>
            <TypographyLabel title="Bond Status" />
            <Controller
              name="bond_status"
              control={control}
              render={({ field }) => (
                <Select
                  sx={{ width: "100%" }}
                  size="small"
                  {...field}
                  value={field.value || ""}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  {BondStatusOptions.map((option) => (
                    <MenuItem key={option.id} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </Box>

          <Box>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <TypographyLabel title="Allotment Date" />
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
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
                  />
                )}
              />
              {errors.startDate && (
                <FormHelperText error>{getErrorMessage(errors.startDate)}</FormHelperText>
              )}
            </LocalizationProvider>
          </Box>

          <Box>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <TypographyLabel title="Maturity Date" />
              <Controller
                name="endDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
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
                  />
                )}
              />
                {errors.endDate && (
                  <FormHelperText error>{getErrorMessage(errors.endDate)}</FormHelperText>
                )}
            </LocalizationProvider>
          </Box>


         <Box>
            <TypographyLabel title="Coupon Rate" />
          <Controller
            name="coupon_rate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                // label="Coupon Rate"

                sx={{  }}
                fullWidth
                size="small"
                placeholder="i.e 5"
                // error={!!errors.coupon_rate}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                    field.onChange(value);
                  }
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

          <Box>
            <TypographyLabel title="Bond Type" />
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <Select
                  sx={{  }}
                  fullWidth
                  size="small"
                  {...field}
                  value={field.value || ""}
                  onChange={(e) => field.onChange(e.target.value)}
                >
                  {SecuiritTypeOptions.map((option) => (
                    <MenuItem key={option.id} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </Box>

        <Box>
            <TypographyLabel title="MF Scheme Size ( % )" />
          <Controller
            name="mf_scheme_size_percentage"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                // label="Scheme Size"
                fullWidth
                size="small"
                placeholder="i.e 5"
                // error={!!errors.mf_scheme_size_percentage}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                    field.onChange(value);
                  }
                }}
                error={
                  !!errors.mf_scheme_size_percentage || Number(field.value) < 0
                }
                helperText={
                  errors.mf_scheme_size_percentage?.message?.toString() ||
                  (Number(field.value) < 0
                    ? "Negative value is not acceptable"
                    : "")
                }
              />
            )}
          />
        </Box>

        <Box>
          <TypographyLabel title="Issue Size ( % )" />
          <Controller
            name="issue_size_percentage"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                // label="Issue Size"
                fullWidth
                size="small"
                placeholder="i.e 10"
                // error={!!errors.issue_size_percentage}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                    field.onChange(value);
                  }
                }}
                error={
                  !!errors.issue_size_percentage || Number(field.value) < 0
                }
                helperText={
                  errors.issue_size_percentage?.message?.toString() ||
                  (Number(field.value) < 0
                    ? "Negative value is not acceptable"
                    : "")
                }
              />
            )}
          />
        </Box>

        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", mt: 1 }}>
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
                        // disabled={data.auto_book_coupon || BondType === "held_to_maturity"}
                        //   disabled={data.auto_book_coupon}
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

          {BondType !== "trading_securities" && (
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
                          // disabled={data.auto_book_amortization || BondType === "held_to_maturity"}
                          // disabled={data.auto_book_amortization}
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
          )}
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
                    amortizationOptions.find((option) => option.id === value) ||
                    null
                  }
                  //   disabled={data.auto_book_amortization}
                  getOptionLabel={(option) => option.amortization_name}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      error={!!errors.amortization_method}
                    />
                  )}
                  onChange={(_, data) => onChange(data ? data.id : "")}
                />
              )}
            />
          </Box>
        ) : null}

   

        <Box
          sx={{
            display: "flex",
            marginTop: "16px",
          }}
        >
          <Button
            variant="contained"
            sx={{
              width: "fit-content",
              borderRadius: "100px",
              padding: "6px 24px",
              fontSize: "14px",
              fontWeight: 600,
              lineHeight: "20px",
              backgroundColor: theme.palette.secondary.main,
              "&:hover": {
                bgcolor: theme.palette.primary.main,
              },
            }}
            type="submit"
            disabled={isPending}
          >
            ADD BOND
            {isPending && (
              <CircularProgress
                size={20}
                sx={{ ml: 1, color: theme.palette.primary.main }}
              />
            )}
          </Button>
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
    </Box>
  );
};
export default BondEntry;

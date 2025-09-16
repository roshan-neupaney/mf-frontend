import React, { useEffect, useState } from "react";
import axios from "axios";
import * as yup from "yup";
import dayjs, { Dayjs } from "dayjs";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Modal,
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
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ErrorIcon from "@mui/icons-material/Error";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import {
  useGetAmortizationMethodData,
  usePatchBondDetails,
} from "services/BondAndDebenture/BondAndDebenture";

interface EditModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  data: any;
  onSave: (updatedData: any) => void;
}

type EditFields = {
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

const schema = yup.object({
    symbol: yup.string().required("Symbol is required").optional(),
    bond_name: yup.string().required("bond name is required").optional(),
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
    bond_stataus: yup.string().required("Bond Status is required").optional(),
    startDate: yup.mixed().required("Start Date is required").optional(),
    endDate: yup.mixed().required("End Date is required").optional(),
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

const EditBondModal: React.FC<EditModalProps> = ({
  open,
  setOpen,
  data,
  onSave,
}) => {
  const theme = useTheme();
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [amortizationOptions, setAmortizationOptions] = useState([]);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] = useState<boolean>(false);

  const { data: amortizationList } = useGetAmortizationMethodData();
  const { mutate: patchBondDetails, isPending } = usePatchBondDetails(data?.id);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      symbol: data.symbol || "",
      bond_name: data.bond_name || "",
      security_type: data.security || "",
      face_value: Number(data.face_value).toFixed(2) ?? "",
      issue_size: data.issue_units ?? "",
      bond_status: data.bond_status || "",
      startDate: dayjs(data.issue_date) ?? "",
      endDate: dayjs(data.maturity_date) ?? "",
      coupon_rate: data.coupon_rate ?? "",
      type: data.type || "trading_securities",
      issue_size_percentage: data.issue_size_percentage ?? "",
      mf_scheme_size_percentage: data.txn_scheme_limit ?? "",
      auto_booking_for_amortization: data.auto_book_amortization || false,
      auto_booking_for_coupon: data.auto_book_coupon || false,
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
        data.amortization_method ?? amortizationList?.responseData[0].value
      );
      setAmortizationOptions(
        amortizationList.responseData.map((item) => ({
          id: item.value,
          amortization_name: item.key,
        }))
      );
    }
  }, [amortizationList, setValue, data.amortization_method]);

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

  const handleSave = (formValues: EditFields) => {
    const formattedValues = {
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

    patchBondDetails(formattedValues, {
      onSuccess: () => {
        setSuccessMsgs("Bond Data updated successfully.");
        setSnackbarSuccessOpen(true);
        onSave(formattedValues);
        setOpen(false);
      },
      onError: (error) => {
        setSnackbarErrorOpen(true);

        if (axios.isAxiosError(error) && error.response) {
          setErrorMsgs(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.issue_units
              ? `Issue Size : ${error.response.data.issue_units[0]}`
              : "Error updating Bond Setup!"
          );
        } else {
          setErrorMsgs("Error updating Bond Setup!");
        }
      },
    });
  };

  const handleClose = () => {
    setOpen(false);
  };

  const getErrorMessage = (error: any): string | undefined => {
    if (typeof error === "string") return error;
    if (error && typeof error.message === "string") return error.message;
    return undefined;
  };

  return (
    <Box>
      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            bgcolor: "background.paper",
            border: "2px solid #fff",
            borderRadius: 8,
            boxShadow: 24,
            p: 4,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <HeaderDesc title="Edit Bond Entry Details" />
            <CloseIcon sx={{ cursor: "pointer" }} onClick={handleClose} />
          </Box>

          <Box
            component="form"
            sx={{ mt: 2 }}
            onSubmit={handleSubmit(handleSave)}
          >
            <Box sx={{ display: "flex", gap: 2 }}>
              <Controller
                name="symbol"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    margin="normal"
                    label="Symbol"
                    error={!!errors.symbol}
                    helperText={getErrorMessage(errors.symbol)}
                  />
                )}
              />
              <Controller
                name="bond_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    fullWidth
                    margin="normal"
                    label="Bond Name"
                    error={!!errors.bond_name}
                    helperText={getErrorMessage(errors.bond_name)}
                  />
                )}
              />
            </Box>

            <Box sx={{ display: "flex", gap: 2, marginBottom: "7px" }}>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: "100%" }}>
                  <TypographyLabel title="Security Type" />
                  <Controller
                    name="security_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        sx={{ width: "260px" }}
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
              </Box>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: "100%" }}>
                  <TypographyLabel title="Face Value" />
                  <Controller
                    name="face_value"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        sx={{ width: "260px" }}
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
              </Box>
            </Box>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Controller
                name="issue_size"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    sx={{ mt: 2.8 }}
                    size="small"
                    fullWidth
                    margin="normal"
                    label="Issue Size"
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

              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: "100%" }}>
                  <TypographyLabel title="Bond Status" />
                  <Controller
                    name="bond_status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        sx={{ width: "260px" }}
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
              </Box>
            </Box>

            <Box sx={{ mt: 0, display: "flex", gap: 2 }}>
              <Box sx={{ width: "100%" }}>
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
                </LocalizationProvider>
              </Box>
              <Box sx={{ width: "100%" }}>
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
                </LocalizationProvider>
              </Box>
            </Box>

            <Box sx={{ mt: 1, display: "flex", gap: 2 }}>
              <Controller
                name="coupon_rate"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Coupon Rate"
                    sx={{ mt: 2.8 }}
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
              <Box>
                <TypographyLabel title="Bond Type" />
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      sx={{ width: "260px" }}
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
            </Box>

            <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
              <Controller
                name="mf_scheme_size_percentage"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="MF Scheme Size ( % )"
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
                      !!errors.mf_scheme_size_percentage ||
                      Number(field.value) < 0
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
              <Controller
                name="issue_size_percentage"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Issue Size ( % )"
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
                              disabled={data.auto_book_coupon}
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
                            disabled={data.auto_book_amortization}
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
                        amortizationOptions.find(
                          (option) => option.id === value
                        ) || null
                      }
                      disabled={data.auto_book_amortization}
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

            <Box sx={{ display: "flex", color: "#9E9E9E", mt: 1 }}>
              <ErrorIcon sx={{ fontSize: "0.9rem", marginTop: "2px" }} />
              <Typography sx={{ fontSize: "12px" }}>
                This entry cannot be updated
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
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
                Save
                {isPending && (
                  <CircularProgress
                    size={20}
                    sx={{ ml: 1, color: theme.palette.primary.main }}
                  />
                )}
              </Button>
            </Box>
          </Box>
        </Box>
      </Modal>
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
export default EditBondModal;

import React, { useState, useEffect } from "react";
import * as yup from "yup";
import dayjs, { Dayjs } from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Modal,
  Box,
  TextField,
  Button,
  useTheme,
  FormControl,
  FormControlLabel,
  Checkbox,
  Autocomplete,
  Select,
  MenuItem,
  Typography,
  CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { useGetAllSectorData } from "services/SectorData/SectorDataServices";
import { usePatchStockDetails } from "services/Stock Mapping/StockMappingService";
import DateField from "components/DateFilter/DateField";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

interface EditModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  data: any;
  onSave: (updatedData: any) => void;
}

type EditFields = {
  symbol: string;
  stock_name: string;
  sector: string;
  stock_description: string;
  price_per_share: string;
  current_units: number;
  stock_paid_up_capital: string;
  is_stock_listed: boolean;
  face_value: string;
  security_type: string;
  scheme_type: string;
  startDate: Dayjs;
  txn_paid_up_limit: string;
  txn_scheme_limit: string;
};

const shareTypeOptions = [
  { label: "Equity Shares", id: 1, value: "equity_shares" },
  { label: "Mutual Funds", id: 2, value: "mutual_funds" },
  { label: "Preference Shares", id: 3, value: "preference_shares" },
];

const EditStockModal: React.FC<EditModalProps> = ({
  open,
  setOpen,
  data,
  onSave,
}) => {
  const theme = useTheme();
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);
  const [sectorOptions, setSectorOptions] = useState<
    { sector_id: any; sector_name: string; sector_code: string }[]
  >([]);
  // const [handleSubmitTrue, setHandleSubmitTrue] = useState<boolean>(false);

  const { mutate: patchStockDetails, isPending } = usePatchStockDetails(
    data?.id
  );

  const schema = yup
    .object({
      symbol: yup.string().required("Symbol is required").optional(),
      stock_name: yup.string().required("Stock name is required").optional(),
      sector: yup.string().required("Sector is required"),
      stock_description: yup
        .string()
        .required("Stock description is required")
        .optional(),
      current_units: yup
        .string()
        .required("Price per share is required")
        .typeError("Price per share must be a number")
        .min(0, "Price per share cannot be negative")
        .optional(),
      stock_paid_up_capital: yup
        .string()
        .required("Stock paid up capital is required")
        .typeError("Stock paid up capital must be a number")
        .min(0, "Stock paid up capital cannot be negative")
        .optional(),
      is_stock_listed: yup
        .boolean()
        .required("Is stock listed is required")
        .optional(),
      face_value: yup
        .string()
        .required("Face value is required")
        .optional()
        .typeError("Face value must be a number")
        .min(0, "Face value cannot be negative"),
      security_type: yup
        .string()
        .required("Security type is required")
        .optional(),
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
      txn_scheme_limit: yup
        .string()
        .required()
        .typeError("Transaction Scheme Type Limit must be a number")
        .min(0, "Transaction Scheme Type Limit cannot be negative")
        .label("Transaction Scheme Type Limit"),
      txn_paid_up_limit: yup
        .string()
        .required()
        .typeError("Transaction Paid Up Capital Limit must be a number")
        .min(0, "Transaction Paid Up Capital Limit cannot be negative")
        .label("Transaction Paid Up Capital Limit"),
    })
    .required();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      symbol: data?.symbol,
      stock_name: data?.stock_name,
      current_units: data?.current_units,
      stock_paid_up_capital: Number(data?.stock_paid_up_capital),
      face_value: Number(data?.face_value),
      security_type: data?.security_type,
      sector: data?.sector,
      txn_scheme_limit: Number(data?.txn_scheme_limit),
      txn_paid_up_limit: Number(data?.txn_paid_up_limit),
      stock_description: data?.stock_description,
      is_stock_listed: data?.is_stock_listed,
      scheme_type: data?.scheme_type ? data?.scheme_type : "close_ended",
      startDate: dayjs(data?.maturity_date),
    },
    resolver: yupResolver<any>(schema),
  });

  const face_value = watch("face_value");
  const schemeType = watch("scheme_type");
  const securityType = watch("security_type");
  const current_units = watch("current_units");

  useEffect(() => {
    if (current_units && face_value) {
      const calculatedValue = (
        Number(current_units) * Number(face_value)
      ).toFixed(2);
      setValue("stock_paid_up_capital", calculatedValue);
    }
  }, [current_units, face_value, setValue]);

  const { data: stockData } = useGetAllSectorData();

  useEffect(() => {
    if (stockData?.isSuccess) {
      setSectorOptions(
        stockData.responseData.map((sector: any) => ({
          sector_id: sector.id,
          sector_name: sector.name,
          sector_code: sector.code,
        }))
      );
    }
  }, [stockData]);

  const handleSave = (formValues: EditFields) => {
    // setHandleSubmitTrue(true);
    const payloadForAllSecurity = {
      price_per_share: formValues.current_units,
      is_stock_listed: formValues.is_stock_listed,
      stock_paid_up_capital: (
        Number(formValues.current_units) * Number(formValues.face_value)
      ).toFixed(2),
      face_value: parseFloat(formValues.face_value).toFixed(2),
      current_units: formValues.current_units,
      sector: formValues.sector,
      security_type: formValues.security_type,
      stock_description: formValues.stock_description,
      stock_name: formValues.stock_name,
      symbol: formValues.symbol,
      txn_paid_up_limit: formValues.txn_paid_up_limit,
      txn_scheme_limit: formValues.txn_scheme_limit,
    };
    const payloadForCloseMF = {
      ...payloadForAllSecurity,
      scheme_type: formValues.scheme_type,
      maturity_date: formValues.startDate.format("YYYY-MM-DD"),
    };
    const payloadForOpenMF = {
      ...payloadForAllSecurity,
      scheme_type: formValues.scheme_type,
    };

    const formattedValues =
      securityType !== "mutual_funds"
        ? payloadForAllSecurity
        : schemeType === "open_ended"
        ? payloadForOpenMF
        : payloadForCloseMF;

    patchStockDetails(formattedValues, {
      onSuccess: () => {
        setSuccessMsgs("Stock Details Updated Successfully.");
        setSnackbarSuccessOpen(true);
        onSave(formattedValues);
        setOpen(false);
      },
      onError: () => {
        setErrorMsgs("Error updating Stock Setup.");
        setSnackbarErrorOpen(true);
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
    <React.Fragment>
      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 600,
            maxHeight: "90vh",
            bgcolor: "background.paper",
            border: "2px solid #fff",
            borderRadius: 8,
            boxShadow: 24,
            p: 3.7,
            overflowY: "auto",
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: "18px",
                color: theme.palette.primary.pureColor,
              }}
            >
              Edit Stock Entry Details
            </Typography>
            <CloseIcon sx={{ cursor: "pointer" }} onClick={handleClose} />
          </Box>

          <Box
            component="form"
            sx={{ mt: 1 }}
            onSubmit={handleSubmit(handleSave)}
          >
            <Box sx={{ display: "flex", gap: 2 }}>
              <Controller
                name="symbol"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    fullWidth
                    margin="normal"
                    label="Symbol"
                    error={!!errors.symbol}
                    helperText={getErrorMessage(errors.symbol)}
                  />
                )}
              />
              <Controller
                name="stock_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    fullWidth
                    margin="normal"
                    label="Stock Name"
                    error={!!errors.stock_name}
                    helperText={getErrorMessage(errors.stock_name)}
                  />
                )}
              />
            </Box>
            <Box sx={{ display: "flex", gap: 2, marginBottom: "7px" }}>
              <Controller
                name="current_units"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    fullWidth
                    margin="normal"
                    label="Number of Shares"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                        field.onChange(value);
                      }
                    }}
                    error={!!errors.current_units || Number(field.value) < 0}
                    helperText={
                      errors.current_units?.message?.toString() ||
                      (Number(field.value) < 0
                        ? "Negative value is not acceptable"
                        : "")
                    }
                  />
                )}
              />

              <Controller
                name="stock_paid_up_capital"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    fullWidth
                    margin="normal"
                    label="Paid Up Capital"
                    error={!!errors.stock_paid_up_capital}
                    helperText={getErrorMessage(errors.stock_paid_up_capital)}
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                    disabled
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                )}
              />
            </Box>
            <Box sx={{ display: "flex", gap: 2, marginBottom: "7px" }}>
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
                        error={!!errors.face_value}
                        disabled
                        InputProps={{
                          readOnly: true,
                        }}
                      />
                    )}
                  />
                </Box>
              </Box>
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
                        {shareTypeOptions.map((option) => (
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
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ width: "100%" }}>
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
                      isOptionEqualToValue={(option, value) =>
                        option.sector_id === value.sector_id
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          error={!!errors.sector}
                          helperText={getErrorMessage(errors.sector)}
                        />
                      )}
                      value={
                        sectorOptions.find(
                          (sector) => sector.sector_id === Number(field.value)
                        ) || null
                      }
                      onChange={(_, data) =>
                        field.onChange(data ? data.sector_id : "")
                      }
                    />
                  )}
                />
              </Box>
              {securityType === "mutual_funds" && (
                <Box sx={{ display: "flex", gap: 2 }}>
                  <Box sx={{ width: "100%" }}>
                    <TypographyLabel title="Scheme Type" />
                    <Controller
                      name="scheme_type"
                      control={control}
                      render={({ field }) => (
                        <Select
                          sx={{ width: "260px" }}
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
            </Box>
            <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
              <Box sx={{ width: "48%" }}>
                {securityType === "mutual_funds" &&
                  schemeType === "close_ended" && (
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
                  )}
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
              <Controller
                name="txn_scheme_limit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    margin="normal"
                    placeholder="1.23"
                    label="Stock Transaction Limit ( Scheme Size %)"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                        field.onChange(value);
                      }
                    }}
                    error={!!errors.txn_scheme_limit || Number(field.value) < 0}
                    helperText={
                      errors.txn_scheme_limit?.message?.toString() ||
                      (Number(field.value) < 0
                        ? "Negative value is not acceptable"
                        : "")
                    }
                  />
                )}
              />
              <Controller
                name="txn_paid_up_limit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="2.54"
                    margin="normal"
                    label="Stock Transaction Limit (Paid Up Capital %)"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                        field.onChange(value);
                      }
                    }}
                    error={
                      !!errors.txn_paid_up_limit || Number(field.value) < 0
                    }
                    helperText={
                      errors.txn_paid_up_limit?.message?.toString() ||
                      (Number(field.value) < 0
                        ? "Negative value is not acceptable"
                        : "")
                    }
                  />
                )}
              />
            </Box>

            <Controller
              name="stock_description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  size="small"
                  fullWidth
                  margin="normal"
                  label="Stock Description"
                  multiline
                  minRows={2}
                  error={!!errors.stock_description}
                  helperText={getErrorMessage(errors.stock_description)}
                />
              )}
            />
            <Box>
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
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: "2px",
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
    </React.Fragment>
  );
};
export default EditStockModal;

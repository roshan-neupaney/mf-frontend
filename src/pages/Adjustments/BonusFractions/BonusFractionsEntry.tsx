import { useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  Select,
  useTheme,
  MenuItem,
  TextField,
  Typography,
  Autocomplete,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TransactionDateField from "components/DateField/TransactionDate";

import { useGetStockSymbolList } from "services/Stock Transaction/StockTransactionService";
import { usePostCreateBonusAdjustment } from "services/Adjustments/BonusFractionsServices";

const schema = yup.object().shape({
  id: yup.string(),
  transaction_date: yup.mixed().required("Transaction Date is required"),
  transaction_type: yup.string().required("Transaction Type is required"),
  security_name: yup.string().required("Security Name is required"),
  bonus_units: yup
    .number()
    .required("Bonus Units are required")
    .integer("Bonus Units must be a whole number")
    .typeError("Bonus Units must be a number"),
});

const BonusFractionsEntry = () => {
  const theme = useTheme();

  const {
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      bonus_units: 0,
      security_name: "",
      transaction_type: "",
      transaction_date: dayjs(),
    },
  });

  const [stockSymbols, setStockSymbols] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successbarOpen, setSuccessbarOpen] = useState<boolean>(false);
  const [emptyStockSymbol, setEmptyStockSymbol] = useState<boolean>(false);

  const { data: stockSymbol } = useGetStockSymbolList();
  const { mutate: createBonusAdjustment } = usePostCreateBonusAdjustment();

  useEffect(() => {
    if (stockSymbol?.responseData) {
      const dataEmpty = stockSymbol?.responseData?.length === 0;
      if (dataEmpty) {
        setEmptyStockSymbol(true);
      }
      const formattedStockSymbols = stockSymbol.responseData.map((item) => ({
        id: item.id,
        symbol: item.symbol,
        stock_name: item.stock_name,
      }));
      setStockSymbols(formattedStockSymbols);
    }
  }, [stockSymbol]);

  const handleOnSubmit = (data: any) => {
    const payload = {
      units: data.bonus_units,
      stock: data.security_name,
      txn_type: data.transaction_type,
      transaction_date: dayjs(data.transaction_date).format("YYYY-MM-DD"),
    };
    createBonusAdjustment(payload, {
      onSuccess: () => {
        reset();
        setSuccessbarOpen(true);
      },
      onError: (error: any) => {
        if (isAxiosError(error) && error.response) {
          const errorData = error.response.data;
          setErrorMessage(
            errorData?.txn_type
              ? errorData?.txn_type
              : errorData?.details
              ? errorData?.details
              : "An error Ocuured while creating Bonus Adjustment entry."
          );
        }
        setErrorbarOpen(true);
      },
    });
  };

  return (
    <>
      <SuccessBar
        setSnackbarOpen={setSuccessbarOpen}
        snackbarOpen={successbarOpen}
        message="Adjustment Passed Successfully!"
      />

      <ErrorBar
        setSnackbarOpen={setErrorbarOpen}
        snackbarOpen={errorbarOpen}
        message={errorMessage}
      />

      <Box component="form" sx={{ mt: 2, width: { xs: "100%", lg: "50%" } }}>
        {emptyStockSymbol && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              width: "630px",
              gap: "3px",
              backgroundColor: theme.palette.grey[200],
              padding: "10px",
              color: theme.palette.grey[600],
              borderRadius: "50px",
            }}
          >
            <InfoOutlinedIcon sx={{ fontSize: "18px" }} />
            <Typography
              sx={{
                fontSize: "15px",
                color: theme.palette.grey[600],
              }}
            >
              Transaction limits for stocks need to be set for them to appear in
              the dropdowns.
            </Typography>
          </Box>
        )}

        <Box sx={{ width: "50px", mt: 2, mb: 2 }}>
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
            Bonus Fraction Details
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <Box sx={{ flex: "calc(50% - 1rem)" }}>
            <TransactionDateField
              dateLabel1="Transaction Date"
              control={control}
            />
          </Box>

          <Box sx={{ flex: "calc(50% - 1rem)" }}>
            <TypographyLabel title="Transaction Type" />
            <Controller
              name="transaction_type"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  size="small"
                  fullWidth
                  error={!!errors.transaction_type}
                >
                  <MenuItem value="bonus_adjustment_short_fall">
                    Short Fall Adjustment
                  </MenuItem>
                  <MenuItem value="bonus_adjustment_excess">
                    Excess Adjustment
                  </MenuItem>
                </Select>
              )}
            />
            {errors.transaction_type && (
              <Typography color="error" sx={{ fontSize: "12px" }}>
                {errors.transaction_type.message}
              </Typography>
            )}
          </Box>

          <Box sx={{ flex: "calc(50% - 1rem)", mb: 1.5 }}>
            <TypographyLabel title="Stock Name" />

            <Controller
              name="security_name"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  size="small"
                  value={
                    stockSymbols.find((stock) => stock.id === field.value) ||
                    null
                  }
                  options={stockSymbols}
                  getOptionLabel={(option) =>
                    `${option.stock_name} (${option.symbol})`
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
                      error={!!errors.security_name}
                      helperText={errors.security_name?.message}
                    />
                  )}
                  renderOption={(props, option) => (
                    <li {...props}>
                      {option.stock_name} ({option.symbol})
                    </li>
                  )}
                />
              )}
            />
          </Box>

          <Box sx={{ flex: "calc(50% - 1rem)", mb: 1.5 }}>
            <TypographyLabel title="Bonus Units" />
            <Controller
              name="bonus_units"
              control={control}
              render={({ field }) => (
                <TextField
                  placeholder="Please Enter Bonus Units"
                  sx={{ width: "100%" }}
                  size="small"
                  {...field}
                  error={!!errors.bonus_units}
                  helperText={errors.bonus_units?.message}
                />
              )}
            />
          </Box>
        </Box>
        <RoundedButton
          title1="Confirm Addition"
          onClick1={handleSubmit(handleOnSubmit)}
        />
      </Box>
    </>
  );
};

export default BonusFractionsEntry;

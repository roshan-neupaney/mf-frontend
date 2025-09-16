import { useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { isAxiosError } from "axios";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Box,
  Select,
  MenuItem,
  useTheme,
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

import {
  useGetBrokerListDate,
  useGetStockSymbolList,
} from "services/Stock Transaction/StockTransactionService";
import { usePostCreateBonusAdjustment } from "services/Adjustments/BonusFractionsServices";
// import { useGetListedUnlistedBDList } from "services/BondAndDebenture/BondDebentureIPOServices";

const schema = yup.object().shape({
  broker: yup.string().required("Broker is required"),
  transaction_date: yup.mixed().required("Transaction Date is required"),
  stock_name: yup.string().optional().label("Stock Code is required"),
  bond_name: yup.string().optional().label("Bond Code is required"),
  units: yup
    .number()
    .required("Units are required")
    .integer("Units must be a whole number")
    .typeError("Units must be a number"),
  transaction: yup.string().required("Transaction type is required"),
  rate: yup
    .string()
    .required("Rate is required")
    .typeError("Rate must be a number")
    .test("decimal", "Rate can only have up to 2 decimal places", (value) =>
      /^\d+(\.\d{1,2})?$/.test(value?.toString())
    ),
});

const CloseoutsEntry = () => {
  const theme = useTheme();
  const {
    watch,
    reset,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      units: null,
      rate: "",
      broker: "",
      bond_name: "",
      stock_name: "",
      transaction: "purchase_close_out",
      transaction_date: dayjs(),
    },
  });

  const shouldDisableBond = watch("stock_name");
  const shouldDisableStock = watch("bond_name");

  const [stockSymbols, setStockSymbols] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successbarOpen, setSuccessbarOpen] = useState<boolean>(false);
  const [emptyStockSymbol, setEmptyStockSymbol] = useState<boolean>(false);

  const { data: brokerData } = useGetBrokerListDate();
  const { data: stockSymbol } = useGetStockSymbolList();
  // const { data: bondData } = useGetListedUnlistedBDList(true);
  const { mutate: createCloseout } = usePostCreateBonusAdjustment();

  const formattedBrokersList = brokerData?.responseData?.map((item) => ({
    id: item.id,
    broker_name: item.broker_name,
    broker_code: item.broker_code,
  }));

  useEffect(() => {
    if (stockSymbol?.responseData) {
      const dataEmpty = stockSymbol.responseData.length === 0;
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

  // const bondSymbols = (bondData && bondData?.responseData) ?? [];

  const handleCloseoutSubmit = (data: any) => {
    const commonPayload = {
      rate: data.rate,
      units: data.units,
      broker: Number(data.broker),
      txn_type: data.transaction,
      transaction_date: dayjs(data.transaction_date).format("YYYY-MM-DD"),
    };
    const stockPayload = {
      ...commonPayload,
      stock: Number(data.stock_name),
    };
    const bondPayload = {
      ...commonPayload,
      bond: Number(data.bond_name),
    };
    const payload = shouldDisableBond ? stockPayload : bondPayload;

    createCloseout(payload, {
      onSuccess: () => {
        setSuccessbarOpen(true);
        reset();
      },
      onError: (error: any) => {
        if (isAxiosError(error) && error.response) {
          const errorData = error.response.data;
          setErrorMessage(
            errorData?.txn_type
              ? errorData?.txn_type
              : errorData?.details
              ? errorData?.details
              : "An error Ocuured while creating Closeout entry."
          );
          setErrorbarOpen(true);
        }
      },
    });
  };

  return (
    <>
      <SuccessBar
        setSnackbarOpen={setSuccessbarOpen}
        snackbarOpen={successbarOpen}
        message="Closeout entry created Successfully!"
      />

      <ErrorBar
        setSnackbarOpen={setErrorbarOpen}
        snackbarOpen={errorbarOpen}
        message={errorMessage}
      />

      <Box sx={{ mt: 2, width: { xs: "100%", lg: "70%", xl: "50%" } }}>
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

        <Box sx={{ width: "50px", mb: 2 }}>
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
            Closeout Details
          </Typography>
        </Box>

        <Box component="form" onSubmit={handleSubmit(handleCloseoutSubmit)}>
          <Box
            sx={{
              mb: 1.5,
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
                name="transaction"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    renderValue={(value) => (
                      <Typography
                        sx={{
                          color:
                            value === "purchase_close_out"
                              ? "green"
                              : theme.palette.error.main,
                        }}
                      >
                        {value === "purchase_close_out" ? "Purchase" : "Sell"}
                      </Typography>
                    )}
                    size="small"
                    fullWidth
                    error={!!errors.transaction}
                  >
                    <MenuItem
                      sx={{
                        color: "green",
                      }}
                      value="purchase_close_out"
                    >
                      Purchase
                    </MenuItem>
                    <MenuItem
                      sx={{
                        color: theme.palette.error.main,
                      }}
                      value="sell_close_out"
                    >
                      Sell
                    </MenuItem>
                  </Select>
                )}
              />
              {errors.transaction && (
                <Typography color="error" sx={{ fontSize: "12px" }}>
                  {errors.transaction.message}
                </Typography>
              )}
            </Box>
          </Box>

          <Box
            sx={{
              mt: 1.5,
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              <TypographyLabel title="Stock Name" />
              <Controller
                name="stock_name"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    size="small"
                    disabled={!!shouldDisableStock}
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
                        error={!!errors.stock_name}
                        helperText={errors.stock_name?.message}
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

            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              {/* <TypographyLabel title="Bond Name" />
              <Controller
                name="bond_name"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    size="small"
                    disabled={!!shouldDisableBond}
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
              /> */}
            </Box>
          </Box>

          <Box
            sx={{
              mt: 1.5,
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
              mb: 2,
            }}
          >
            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              <TypographyLabel title="Broker Name" />
              <Controller
                name="broker"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    size="small"
                    options={formattedBrokersList}
                    getOptionLabel={(option) =>
                      `${option.broker_name} (${option.broker_code})`
                    }
                    value={
                      formattedBrokersList?.find(
                        (option) => option.id === field.value
                      ) || null
                    }
                    onChange={(event, value) => {
                      if (value) {
                        field.onChange(value.id);
                      } else {
                        field.onChange(null);
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        error={!!errors.broker}
                        helperText={errors.broker?.message}
                      />
                    )}
                  />
                )}
              />
            </Box>

            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              <TypographyLabel title="Closeout Units" />
              <Controller
                name="units"
                control={control}
                render={({ field }) => (
                  <TextField
                    placeholder="Please Enter Units"
                    sx={{ width: "100%" }}
                    size="small"
                    {...field}
                    error={!!errors.units}
                    helperText={errors.units?.message}
                  />
                )}
              />
            </Box>

            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              <TypographyLabel title="Rate" />
              <Controller
                name="rate"
                control={control}
                render={({ field }) => (
                  <TextField
                    placeholder="Please Enter rate"
                    sx={{ width: "50%" }}
                    size="small"
                    {...field}
                    error={!!errors.rate}
                    helperText={errors.rate?.message}
                    onChange={(e) => {
                      const value = e.target.value;
                      const regex = /^\d*\.?\d{0,2}$/;
                      if (regex.test(value)) {
                        field.onChange(value);
                      }
                    }}
                  />
                )}
              />
            </Box>
          </Box>

          <RoundedButton
            title1="Confirm Addition"
            // onClick1={handleSubmit(handleCloseoutSubmit)}
          />
        </Box>
      </Box>
    </>
  );
};

export default CloseoutsEntry;

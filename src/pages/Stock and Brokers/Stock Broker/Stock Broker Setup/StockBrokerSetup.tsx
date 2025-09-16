import { useState } from "react";
import axios from "axios";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import {
  Box,
  TextField,
  Typography,
  MenuItem,
  useTheme,
  Select,
} from "@mui/material";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { usePatchStockBrokerData } from "services/StockBroker/StockBrokerServices";

type Data = {
  stock_exchange: string;
  broker_code: string;
  broker_name: string;
  broker_address: string;
  transaction_limit: number;
  schema_name: string;
  total_transaction_limit: number;
};

const schema = yup
  .object({
    stock_exchange: yup.string().required("Stock Exchange is required"),
    broker_code: yup
      .number()
      .required("Broker Code is required")
      .positive("Broker Code must be a positive number"),
    broker_name: yup.string().required("Broker Name is required"),
    broker_address: yup.string().required("Address is required"),
    transaction_limit: yup
      .number()
      .required("Transaction Limit is required")
      .typeError("Transaction Limit must be a number")
      .min(0, "Transaction Limit must be a positive number")
      .positive("Transaction Limit must be a positive number"),
    total_transaction_limit: yup
      .number()
      .required("Total Transaction Limit is required")
      .typeError("Total Transaction Limit must be a number")
      .min(0, "Total Transaction Limit must be a positive number")
      .positive("Total Transaction Limit must be a positive number"),
  })
  .required();

const StockBrokerSetup = () => {
  const theme = useTheme();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<Data>({
    resolver: yupResolver<any>(schema),
  });

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);

  const {
    mutate: patchStockBrokerData,
    isError: ErrorBrokerData,
    isPending,
  } = usePatchStockBrokerData();

  const handleSetupBroker = (data: Data) => {
    const tempData = {
      stock_exchange: data.stock_exchange,
      broker_code: data.broker_code,
      broker_name: data.broker_name,
      broker_address: data.broker_address,
      transaction_limit: data.transaction_limit,
      total_transaction_limit: data.total_transaction_limit,
    };

    patchStockBrokerData(tempData, {
      onSuccess: () => {
        setValue("broker_name", "");
        setValue("stock_exchange", "");
        setValue("broker_code", "");
        setValue("transaction_limit", 0);
        setValue("broker_address", "");
        setValue("total_transaction_limit", 0);
        setSnackbarOpen(true);
      },
      onError: (error) => {
        setErrorbarOpen(true);

        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.broker_code
              ? error.response.data.broker_code[0]
              : error.response.data.transaction_limit
              ? error.response.data.transaction_limit[0]
              : error.response.data.total_transaction_limit
              ? error.response.data.total_transaction_limit[0]
              : "Error in submitting data!"
          );
        } else {
          setErrorMessage("Error in submitting data!");
          console.error(error);
        }
      },
    });
  };

  return (
    <>
      {snackbarOpen && (
        <SuccessBar
          snackbarOpen={snackbarOpen}
          message={"Successfully Submitted!"}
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
        onSubmit={handleSubmit(handleSetupBroker)}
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
            Broker Definition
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
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                width: "50%",
              }}
            >
              <Box sx={{ width: "100%", flex: "calc(50%-1rem)" }}>
                <TypographyLabel title={"Scheme Name"} />

                <Controller
                  name="schema_name"
                  defaultValue="Navya Large Cap Fund"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      size="small"
                      fullWidth
                      placeholder="Please Select Schema"
                    >
                      <MenuItem value="Navya Large Cap Fund">
                        NAVYA LARGE CAP FUND
                      </MenuItem>
                    </Select>
                  )}
                />

                {errors.schema_name && (
                  <Typography color="error">
                    {errors.schema_name.message}
                  </Typography>
                )}
              </Box>
            </Box>

            <Box sx={{ width: "50%", flex: "calc(50%-1rem)" }}>
              <TypographyLabel title={"Stock Exchange"} />
              <Controller
                name="stock_exchange"
                defaultValue="NEPSE"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    size="small"
                    fullWidth
                    placeholder="Please Select Stock Exchange"
                    disabled
                  >
                    <MenuItem value="NEPSE">NEPSE</MenuItem>
                  </Select>
                )}
              />
              {errors.stock_exchange && (
                <Typography color="error" sx={{ fontSize: "12px" }}>
                  {errors.stock_exchange.message}
                </Typography>
              )}
            </Box>
            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Broker Code"} />
              <Controller
                name="broker_code"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please Enter Broker Code"
                    error={!!errors.broker_code}
                    helperText={errors.broker_code?.message}
                  />
                )}
              />
            </Box>
            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Name"} />
              <Controller
                name="broker_name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please Enter Broker Name"
                    error={!!errors.broker_name}
                    helperText={errors.broker_name?.message}
                  />
                )}
              />
            </Box>
            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Address"} />
              <Controller
                name="broker_address"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please Enter Address"
                    error={!!errors.broker_address}
                    helperText={errors.broker_address?.message}
                  />
                )}
              />
            </Box>
            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Per Transaction Limit"} />
              <Controller
                name="transaction_limit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please Enter Transaction Limit"
                    error={!!errors.transaction_limit}
                    helperText={errors.transaction_limit?.message}
                  />
                )}
              />
            </Box>
            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Total Transaction Limit"} />
              <Controller
                name="total_transaction_limit"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="Please Enter Total Transaction Limit"
                    error={!!errors.total_transaction_limit}
                    helperText={errors.total_transaction_limit?.message}
                  />
                )}
              />
            </Box>
          </Box>
        </Box>
        <Box>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Box>
              <RoundedButton title1="Setup Stock Broker" loading={isPending} />
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default StockBrokerSetup;

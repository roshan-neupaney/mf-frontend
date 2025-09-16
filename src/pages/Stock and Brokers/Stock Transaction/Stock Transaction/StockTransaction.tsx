import { useState, useEffect } from "react";
import axios from "axios";
import dayjs from "dayjs";
import * as yup from "yup";
import { ColumnDef } from "@tanstack/react-table";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  TextField,
  Autocomplete,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Select,
  useTheme,
  MenuItem,
  InputAdornment,
} from "@mui/material";
import { CalendarMonth } from "@mui/icons-material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import ReactTable from "components/Table/ReactTable";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TransactionDateField from "components/DateField/TransactionDate";
import { transactionOptions } from "constants/Stock Data/StockData";
import {
  useGetBrokerListDate,
  // useGetStockSymbolList,
  useGetAllStockSymbolList,
  usePostCreateStockTransaction,
} from "services/Stock Transaction/StockTransactionService";

interface Transaction {
  original?: Transaction;
  transaction_method: string;
  transaction_date?: any;
  stock_code: string;
  units: number;
  rate: string;
  broker_code: number;
}

export interface TransactionList {
  transaction_list: Transaction[];
}

const schema = yup
  .object({
    transaction_method: yup.string().required("Transaction Method is required"),
    transaction_date: yup.mixed().required("Transaction Date is required"),
    stock_code: yup.string().required("Stock Code is required"),
    units: yup
      .number()
      .required("Units are required")
      .integer("Units must be a whole number")
      .min(0, "Units cannot be negative")
      .typeError("Units must be a number"),
    rate: yup
      .string()
      .required("Rate is required")
      .typeError("Rate must be a number")
      .min(0, "Rate cannot be negative")
      .test("decimal", "Rate can only have up to 2 decimal places", (value) =>
        /^\d+(\.\d{1,2})?$/.test(value?.toString())
      ),
    broker_code: yup.number().optional().nullable(),
  })
  .required();

const StockTransaction = () => {
  const theme = useTheme();
  const {
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<Transaction>({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      transaction_method: "purchase",
      stock_code: "",
      units: 0,
      transaction_date: dayjs(),
      rate: "",
      broker_code: null,
    },
  });
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const daycloseNAVDate = useGlobalStore((state) => state.dayCloseDate);
  const MinDaycloseDate =
    dayjs(daycloseNAVDate) === dayjs()
      ? daycloseNAVDate
      : DateFormatterDays.format(daycloseNAVDate);

  const todayDate = dayjs().format("YYYY-MM-DD");
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [stockSymbols, setStockSymbols] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [openEditDialog, setOpenEditDialog] = useState<boolean>(false);
  // const [emptyBrokerCode, setEmptyBrokerCode] = useState<boolean>(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState<boolean>(false);
  // const [emptyStockSymbol, setEmptyStockSymbol] = useState<boolean>(false);
  const [brokerCodeDropdown, setBrokerCodeDropdown] = useState<any[]>([]);
  const [showTransactions, setShowTransactions] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] = useState<boolean>(false);

  const [selectedStockSymbol, setSelectedStockSymbol] = useState(null);
  const [isStockListed , setIsStockListed] = useState<boolean>(true);

  const { data: brokerData, isSuccess: isBrokerDataSuccess } = useGetBrokerListDate();
  const { data: stockSymbol, isSuccess: isStockSymbolSuccess } = useGetAllStockSymbolList();

  const { mutate: CreateStockTransaction, isPending } =
    usePostCreateStockTransaction();

  const stockCode = watch("stock_code");

  useEffect(() => {
    if (isStockSymbolSuccess && stockSymbol?.responseData) {
      const formattedStockSymbols = stockSymbol?.responseData?.map((item) => ({
        stock_name: item.stock_name,
        symbol: item.symbol,
      }));
      setStockSymbols(formattedStockSymbols);

      const foundStockSymbol = stockSymbol?.responseData?.find(
        (stock) => stock?.symbol === stockCode
      );
      setSelectedStockSymbol(foundStockSymbol);
    }
  }, [stockSymbol, isStockSymbolSuccess, stockCode , selectedStockSymbol]);

  useEffect(() => {
    if (selectedStockSymbol) {
      setIsStockListed(selectedStockSymbol?.is_stock_listed);
    }
  }, [selectedStockSymbol]);


  useEffect(() => {
    if ( isBrokerDataSuccess && brokerData?.responseData) {
      const formattedBrokers = brokerData?.responseData?.map((item) => ({
        broker_name: item.broker_name,
        broker_code: item.broker_code,
      }));
      setBrokerCodeDropdown(formattedBrokers);
    }
  }, [brokerData,  isBrokerDataSuccess]);

  const handleAddTransaction = (data: Transaction) => {
    const selectedStockMaturityDate =
      stockSymbol &&
      stockSymbol?.responseData?.find(
        (stock) => stock.symbol === data.stock_code
      )?.maturity_date;

    if (selectedStockMaturityDate < todayDate) {
      setErrorMsgs(
        `Stock ${data.stock_code} has exceeded its maturity date of ${selectedStockMaturityDate}`
      );
      setSnackbarErrorOpen(true);
      return;
    }
    const newTransaction: Transaction = {
      ...data,
      broker_code: Number(data.broker_code),
      units: Number(data.units),
      rate: data.rate,
      transaction_date: dayjs(data.transaction_date).format("YYYY-MM-DD"),
    };
    setTransactions((prevTransactions) => [
      ...prevTransactions,
      newTransaction,
    ]);
    setShowTransactions(true);
    reset({
      broker_code: data.broker_code,
      transaction_method:
        data.transaction_method === "purchase" ? "purchase" : "sell",
      transaction_date: data.transaction_date,
    });
  };

  const handleCompleteTransaction = async () => {
    try {
      const sanitizedTransactions = transactions.map(({ ...rest }) => ({
        ...rest,
        units: Number(rest.units),
        rate: parseFloat(rest.rate),
      }));
      const payload = { transaction_list: sanitizedTransactions };

      if (sanitizedTransactions.length === 0) {
        setErrorMsgs("Please add at least one transaction before submitting.");
        setSnackbarErrorOpen(true);
        return;
      }

      const finalPayload = isStockListed
        ? { ...payload, broker_code: selectedStockSymbol?.broker_code }
        : payload;


      await CreateStockTransaction(finalPayload, {
        onSuccess: () => {
          setSuccessMsgs("Stock Transaction Entry Request has been submitted.");
          setSnackbarSuccessOpen(true);
          reset();
          setTransactions([]);
          setShowTransactions(false);
        },
        onError: (error) => {
          console.log(error, "Error completing transaction");
          setSnackbarErrorOpen(true);
          if (axios.isAxiosError(error) && error.response) {
            setErrorMsgs(
              error.response.data.detail
                ? error.response.data.detail
                : error.response.data.stock_code
                ? error.response.data.stock_code[0]
                : error.response.data.details
                ? error.response.data.details[0]
                : error.response.data.non_field_errors
                ? error.response.data.non_field_errors[0]
                : "Error completing transaction!"
            );
          }
        },
      });
    } catch (error) {
      console.error("Error completing transaction:", error);
    }
  };

  const handleEdit = (item: Transaction) => {
    setSelectedTransaction({ ...item, original: item });
    setOpenEditDialog(true);
  };

  const handleDelete = (item: Transaction) => {
    setSelectedTransaction(item);
    setOpenDeleteDialog(true);
  };

  const handleEditSave = () => {
    if (selectedTransaction) {
      const updatedTransaction = {
        ...selectedTransaction,
        units: Number(selectedTransaction.units),
        rate: selectedTransaction.rate,
      };
      setTransactions((prevTransactions) =>
        prevTransactions.map((transaction) =>
          transaction === selectedTransaction.original
            ? updatedTransaction
            : transaction
        )
      );
      setSelectedTransaction(null);
      setOpenEditDialog(false);
    }
  };

  const handleDeleteConfirm = () => {
    if (selectedTransaction) {
      setTransactions(
        transactions.filter(
          (transaction) => transaction !== selectedTransaction
        )
      );
      setSelectedTransaction(null);
      setOpenDeleteDialog(false);
    }
  };

  const StockTransactionTableEntryHeader: ColumnDef<Transaction>[] = [
    {
      header: "Transaction Date",
      accessorKey: "transaction_date",
      cell: (data) => (
        <Typography sx={{ fontSize: "14px", textAlign: "left" }}>
          {data.row.original.transaction_date}
        </Typography>
      ),
    },
    {
      header: "Transaction Method",
      accessorKey: "transaction_method",
      cell: (data) => {
        const transactionMethod = data.row.original.transaction_method;
        const displayTransactionMethod =
          transactionMethod === "purchase" ? "Purchase" : "Sell";
        return (
          <Typography sx={{ fontSize: "14px", textAlign: "left" }}>
            {displayTransactionMethod}
          </Typography>
        );
      },
    },
    {
      header: "Broker Code",
      accessorKey: "broker_code",
      cell: (data) => (
        <Typography sx={{ fontSize: "14px", textAlign: "left" }}>
          {data.row.original.broker_code || "-"}
        </Typography>
      ),
    },
    {
      header: "Stock Code",
      accessorKey: "stock_code",
      cell: (data) => (
        <Typography sx={{ fontSize: "14px", textAlign: "left" }}>
          {data.row.original.stock_code}
        </Typography>
      ),
    },
    {
      header: "Units",
      accessorKey: "units",
      cell: (data) => (
        <Typography sx={{ fontSize: "14px", textAlign: "left" }}>
          {Number(data.row.original.units).toLocaleString()}
        </Typography>
      ),
    },
    {
      header: "Rate",
      accessorKey: "rate",
      cell: (data) => (
        <Typography sx={{ fontSize: "14px" }}>
          {" "}
          {Number(data.row.original.rate).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 4,
          })}
        </Typography>
      ),
    },
    {
      header: "Total Amount",
      accessorKey: "amount",
      cell: (data) => {
        const totalAmount =
          Number(data.row.original.units) * Number(data.row.original.rate);
        return (
          <Typography
            sx={{ fontSize: "14px", textAlign: "right", width: "90%" }}
          >
            {" "}
            {totalAmount.toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 4,
            })}
          </Typography>
        );
      },
    },
    {
      header: "Actions",
      accessorKey: "actions",
      cell: (data) => (
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
          }}
        >
          <Button
            onClick={() => handleEdit(data.row.original)}
            variant="text"
            color="primary"
            sx={{ minWidth: 0 }}
          >
            <EditOutlinedIcon sx={{ color: "#3E2723" }} />
          </Button>
          <Button
            onClick={() => handleDelete(data.row.original)}
            variant="text"
            color="primary"
            sx={{ minWidth: 0 }}
          >
            <DeleteOutlineOutlinedIcon />
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <>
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

      <Box
        component="form"
        sx={{ width: { sm: "80%", md: "80%", lg: "70%" } }}
        onSubmit={handleSubmit(handleAddTransaction)}
      >
        {(stockSymbol?.responseData?.length > 0 || brokerData?.responseData?.length === 0) && (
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
              Transaction limits for stocks and stock brokers need to be set for
              them to appear in the dropdowns.
            </Typography>
          </Box>
        )}

        <Box sx={{ mt: 2 }}>
          <HeaderDesc title="Transaction Details" />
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
              <TransactionDateField
                dateLabel1="Transaction Date"
                control={control}
              />
            </Box>

            <Box sx={{ flex: "calc(50% - 1rem)" }}>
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
                  >
                    <MenuItem
                      sx={{
                        color: "green",
                      }}
                      value="purchase"
                    >
                      Purchase
                    </MenuItem>
                    <MenuItem
                      sx={{
                        color: theme.palette.error.main,
                      }}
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


            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              <TypographyLabel title="Stock Symbol" />
              <Controller
                name="stock_code"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    size="small"
                    value={
                      stockSymbols?.find(
                        (stock) => stock.symbol === field.value
                      ) || null
                    }
                    options={stockSymbols}
                    getOptionLabel={(option) =>
                      `${option.stock_name} (${option.symbol})`
                    }
                    onChange={(event, value) => {
                      if (value) {
                        field.onChange(value.symbol);
                      } else {
                        field.onChange("");
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        error={!!errors.stock_code}
                        helperText={errors.stock_code?.message}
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

           {isStockListed ? (
            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              <TypographyLabel title="Broker Code" />
              <Controller
                name="broker_code"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    size="small"
                    options={brokerCodeDropdown}
                    getOptionLabel={(option) =>
                      `${option.broker_name} (${option.broker_code})`
                    }
                    value={
                      brokerCodeDropdown?.find(
                        (option) => option.broker_code === field.value
                      ) || null
                    }
                    onChange={(event, value) => {
                      if (value) {
                        field.onChange(value.broker_code);
                      } else {
                        field.onChange(null);
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        error={!!errors.broker_code}
                        helperText={errors.broker_code?.message}
                      />
                    )}
                  />
                )}
              />
            </Box>
            ) : (
              <Box sx={{ flex: "calc(50% - 1rem)" }}>
              </Box>
            )}

            

            <Box sx={{ flex: "calc(50% - 1rem)" }}>
              <TypographyLabel title="Units" />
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

            <Box sx={{ flex: "calc(50% - 1rem)", ml: "4px" }}>
              <TypographyLabel title="Rate" />
              <Controller
                name="rate"
                control={control}
                render={({ field }) => (
                  <TextField
                    placeholder="Please Enter Rate"
                    sx={{ width: "100%" }}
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
        </Box>

        <Box mt={2}>
          <RoundedButton
            title1="Add Transaction"
            onClick1={handleSubmit(handleAddTransaction)}
          />
        </Box>
      </Box>

      {showTransactions && transactions.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <HeaderDesc title="Transaction Entries" />
          <Box
            sx={{
              mt: 1.5,
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
              // width: "120%",
            }}
          >
            <ReactTable
              columns={StockTransactionTableEntryHeader}
              data={transactions}
              showPagination={false}
            />
          </Box>
          <Box mt={2}>
            <RoundedButton
              title1="Complete Transaction"
              onClick1={handleCompleteTransaction}
              loading={isPending}
            />
          </Box>
        </Box>
      )}

      {showTransactions && (
        <>
          <Box>
            <Dialog
              open={openEditDialog}
              onClose={() => setOpenEditDialog(false)}
            >
              <DialogTitle>Edit Transaction</DialogTitle>
              <DialogContent>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "1rem",
                  }}
                >
                  <Box sx={{ flex: "calc(50% - 1rem)" }}>
                    <TypographyLabel title="Stock Symbol" />
                    <Autocomplete
                      size="small"
                      options={stockSymbols}
                      disabled
                      value={selectedTransaction?.stock_code || ""}
                      onChange={(event, value) =>
                        setSelectedTransaction((prev) =>
                          prev ? { ...prev, stock_code: value || "" } : null
                        )
                      }
                      renderInput={(params) => <TextField {...params} />}
                    />
                  </Box>
                  <Box sx={{ flex: "calc(50% - 1rem)" }}>
                    <TypographyLabel title="Transaction Date" />

                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <MobileDatePicker
                        maxDate={dayjs()}
                        minDate={dayjs(
                          MinDaycloseDate ? MinDaycloseDate : allotmentDate
                        )}
                        value={dayjs(selectedTransaction?.transaction_date)}
                        onChange={(value) =>
                          setSelectedTransaction((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  transaction_date:
                                    dayjs(value).format("YYYY-MM-DD"),
                                }
                              : null
                          )
                        }
                        format="YYYY-MM-DD"
                        slotProps={{
                          textField: {
                            size: "small",
                            placeholder: "YYYY-MM-DD",
                            InputProps: {
                              endAdornment: (
                                <InputAdornment position="end">
                                  <CalendarMonth />
                                </InputAdornment>
                              ),
                            },
                          },
                        }}
                        sx={{
                          width: "100%",
                          "& .MuiSvgIcon-root": {
                            width: "18px",
                            height: "18px",
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </Box>
                  <Box sx={{ flex: "calc(50% - 1rem)" }}>
                    <TypographyLabel title="Transaction Type" />
                    <Autocomplete
                      size="small"
                      options={transactionOptions}
                      value={selectedTransaction?.transaction_method || ""}
                      onChange={(event, value) =>
                        setSelectedTransaction((prev) =>
                          prev
                            ? { ...prev, transaction_method: value || "" }
                            : null
                        )
                      }
                      renderInput={(params) => <TextField {...params} />}
                    />
                  </Box>

                  <Box sx={{ flex: "calc(50% - 1rem)" }}>
                    <TypographyLabel title="Broker Code" />

                    <Autocomplete
                      size="small"
                      options={brokerCodeDropdown}
                      getOptionLabel={(option) =>
                        `${option.broker_name} (${option.broker_code})`
                      }
                      value={
                        brokerCodeDropdown.find(
                          (option) =>
                            option.broker_code ===
                            selectedTransaction?.broker_code
                        ) || null
                      }
                      disabled={
                        selectedTransaction?.broker_code === 0 ? true : false
                      }
                      onChange={(event, value) =>
                        setSelectedTransaction((prev) =>
                          prev
                            ? { ...prev, broker_code: value?.broker_code || "" }
                            : null
                        )
                      }
                      renderInput={(params) => <TextField {...params} />}
                    />
                  </Box>
                  <Box sx={{ flex: "calc(50% - 1rem)" }}>
                    <TypographyLabel title="Unit" />
                    <TextField
                      sx={{ width: "100%" }}
                      size="small"
                      value={selectedTransaction?.units || ""}
                      onChange={(e) =>
                        setSelectedTransaction((prev) =>
                          prev
                            ? { ...prev, units: Number(e.target.value) }
                            : null
                        )
                      }
                    />
                  </Box>
                  <Box sx={{ flex: "calc(50% - 1rem)" }}>
                    <TypographyLabel title="Rate" />
                    <TextField
                      sx={{ width: "100%" }}
                      size="small"
                      value={selectedTransaction?.rate}
                      onChange={(e) =>
                        setSelectedTransaction((prev) =>
                          prev ? { ...prev, rate: e.target.value } : null
                        )
                      }
                    />
                  </Box>
                </Box>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={() => setOpenEditDialog(false)}
                  color="primary"
                >
                  Cancel
                </Button>
                <Button onClick={handleEditSave} color="primary">
                  Save
                </Button>
              </DialogActions>
            </Dialog>

            <Dialog
              open={openDeleteDialog}
              onClose={() => setOpenDeleteDialog(false)}
            >
              <DialogTitle>Confirm Delete</DialogTitle>
              <DialogContent>
                <Typography>
                  Are you sure you want to delete this transaction?
                </Typography>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={() => setOpenDeleteDialog(false)}
                  color="primary"
                >
                  Cancel
                </Button>
                <Button onClick={handleDeleteConfirm} color="primary">
                  Delete
                </Button>
              </DialogActions>
            </Dialog>
          </Box>
        </>
      )}
    </>
  );
};

export default StockTransaction;

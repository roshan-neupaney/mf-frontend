import React, { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import axios from "axios";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Autocomplete,
  Box,
  Button,
  Divider,
  FormControl,
  IconButton,
  Input,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Table,
  TableBody,
  TableCell,
  TableCellProps,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  styled,
  useTheme,
} from "@mui/material";
import { Empty } from "antd";
//mui icons
import Add from "@mui/icons-material/Add";
import TuneIcon from "@mui/icons-material/Tune";
import UploadIcon from "@mui/icons-material/Upload";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import { axiosInstance } from "config/axiosInstance";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import DropdownWithIcon from "components/Button/DropDown";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ExportButton from "components/Button/ExportButton";
import { PostingTable } from "components/Table/PostingTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TransactionDateField from "components/DateField/TransactionDate";
import {
  // useGetAllStockTransactionListByID,
  useGetBrokerListDate,
  useGetStockTransactionListDate,
  usePatchStockDetails,
  usePostCreateSettlementTransaction,
  useStockAttachmentFile,
} from "services/Stock Transaction/StockTransactionService";
import {
  SettlementTableColumns,
  SettlementTableHeaders,
} from "constants/Stock Transaction/SettlementTable";

export interface Settlement {
  sn: number;
  bank_name: string;
  bank_account: number;
  txn_type: string;
  payment_id: string;
  txn_charge: string;
  txn_amount: number;
}

export interface SettlementList {
  id: number;
  stock_transaction_id: number;
  narration: string;
  settlement_date: string;
  settlement_list: Settlement[];
}

const schema = yup
  .object()
  .shape({
    stock_transaction_id: yup.number().label("Stock Transaction ID"),
    settlement_list: yup.mixed(),
    narration: yup.string().optional(),
    transaction_date: yup.string(),
    startDate: yup.object().required(),
    endDate: yup.object().required(),
  })
  .required();

const columns = [
  {
    label: "S.No",
    width: "4%",
  },
  {
    label: "Bank Name",
    width: "20%",
  },
  {
    label: "Bank Account",
    width: "20%",
  },
  {
    label: "Payment Method",
    width: "15%",
  },
  {
    label: "Cheque / Payment ID",
    width: "20%",
  },
  {
    label: "Amount",
    width: "20%",
  },
  {
    label: "Transaction Fee",
    width: "10%",
  },
];

const DefTableCell = styled(TableCell)<TableCellProps>(({ theme }) => ({
  height: "1rem",
  padding: "0rem",
  lineHeight: 1.5,
  fontFamily: "inherit",
  borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
  borderBottom: `1px solid ${theme.palette.secondary.lightGrey}`,

  "&.MuiTableCell-root:last-child": {
    borderRight: "none",
  },
}));

const txnOptions = [
  { value: "all", label: "All" },
  { value: "purchase", label: "Purchase" },
  { value: "sell", label: "Sell" },
];

export default function Settlement() {
  const theme = useTheme();

  const { control, handleSubmit, reset, watch, getValues, setValue } = useForm({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      narration: "",
      startDate: dayjs(),
      endDate: dayjs(),
      transaction_date: dayjs(),
    },
  });

  const [search, setSearch] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectedRow, setSelectedRow] = useState(null);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [broker, setBroker] = useState<string>("Select Broker");
  const [resetCheckbox, setResetCheckBox] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  // const [displayData, setDisplayData] = useState<SettlementTableHeaders[]>([]);
  const [uploadDocument, setUploadDocument] = useState<File | null>(null);

  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);
  // Editable field state variables
  const [rate, setRate] = useState<string>(selectedRow?.rate || "");
  const [basePrice, setBasePrice] = useState<number>(
    selectedRow?.base_price || 0
  );
  const [commissionRate, setCommissionRate] = useState<string>(
    selectedRow?.commission_amount || "NA"
  );
  const [sebon, setSebon] = useState<string>(selectedRow?.sebon_charge || "");
  const [dpCharge, setDpCharge] = useState(selectedRow?.dp_charge || "");

  const [sebonChargePct, setSebonChargePct] = useState<number>(
    selectedRow?.sebon_charge_pct || 0
  );

  const [capitalGainTax, setCapitalGainTax] = useState<string>(
    selectedRow?.capital_gain_tax || "NA"
  );
  const [effectiveRate, setEffectiveRate] = useState<string>(
    selectedRow?.effective_rate || "NA"
  );
  const [totalAmount, setTotalAmount] = useState<number>(
    selectedRow?.total_amount || 0
  );

  const [quantity, setQuantity] = useState<string>(selectedRow?.units || "NA");

  const [AllBanks, setAllBanks] = useState([]);
  const [txnType, setTxnType] = useState<string>("all");
  const [bankInitials, setBankInitial] = useState<string>("");
  const [brokerCodeDropdown, setBrokerCodeDropdown] = useState<any[]>([]);
  const [rows, setRows] = useState([
    {
      sn: 1,
      bank_name: "",
      bank_id: null,
      bank_account: 0,
      txn_type: "fund_transfer",
      payment_id: "",
      txn_amount: null,
      txn_charge: "",
    },
  ]);

  const [BankOptions, setBankOptions] = useState<
    { value: number; label: string }[]
  >([]);
  const [CurrentAccounts, setCurrentAccounts] = useState<
    {
      CURRENT: any;
      bank_id: any;
      account_id: number;
      account_number: string;
    }[]
  >([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const handleChangeTxnType = (e: SelectChangeEvent<typeof txnType>) => {
    setTxnType(e.target.value);
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const watchedRate = watch("rate", rate);
  const watchedUnits = watch("units", quantity);
  const watchedDpCharge = watch("dp_charge", dpCharge);
  const watchedSebonCharge = watch("sebon_charge", sebon);
  const watchedCGT = watch("capital_gain_tax", capitalGainTax);
  const watchedBrokerCharge = watch("commission_rate", commissionRate);

  const isSellTransaction = selectedRow?.txn_type === "sell";

  useEffect(() => {
    const rateValue = parseFloat(watchedRate || 0);
    const unitsValue = parseFloat(watchedUnits || 0);
    const commissionValue = parseFloat(watchedBrokerCharge || 0);
    const sebonValue = parseFloat(watchedSebonCharge || 0);
    const dpChargeValue = parseFloat(watchedDpCharge || 0);
    const cgtValue = parseFloat(watchedCGT || 0);

    const newBasePrice = rateValue * unitsValue;
    setBasePrice(newBasePrice);

    // const BrokerRate
    let newTotalAmount = 0;
    if (selectedRow?.txn_type === "purchase") {
      newTotalAmount =
        newBasePrice + (commissionValue + sebonValue + dpChargeValue);
    } else if (selectedRow?.txn_type === "sell") {
      newTotalAmount =
        newBasePrice -
        (commissionValue + sebonValue + dpChargeValue + cgtValue);
    }

    setTotalAmount(newTotalAmount);
  }, [
    watchedRate,
    watchedUnits,
    watchedBrokerCharge,
    watchedSebonCharge,
    watchedDpCharge,
    watchedCGT,
  ]);

  const { data: brokerData } = useGetBrokerListDate();

  const handleChangeBrokerCode = (e: SelectChangeEvent<typeof broker>) => {
    setBroker(e.target.value);
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const {
    mutate: createSettlementTransactionData,
    isPending: PendingSettlementTrxn,
  } = usePostCreateSettlementTransaction();

  const { mutate: StockAttachmentFile } = useStockAttachmentFile();

  const { mutate: patchStockDetails } = usePatchStockDetails(selectedRow?.id);

  const {
    data: stockTransactionListDataByDate,
    isSuccess: stockTransactionListByDateSuccess,
  } = useGetStockTransactionListDate(
    searchData.from_date,
    searchData?.to_date,
    pagination.pageIndex + 1,
    broker === "Select Broker" ? "" : broker,
    txnType === "all" ? "" : txnType,
    pageSize,
    search
  );

  const totalPageCount = Math.ceil(
    stockTransactionListDataByDate?.responseData?.count / pageSize
  );

  useEffect(() => {
    if (selectedRows && selectedRows.length > 0) {
      setSelectedRow(selectedRows[0]);
      setRate(String(selectedRows[0]?.rate));
      setBasePrice(selectedRows[0]?.base_price);
      setCommissionRate(selectedRows[0]?.commission_amount);
      setCapitalGainTax(selectedRows[0]?.capital_gain_tax);
      setEffectiveRate(selectedRows[0]?.effective_rate);
      setTotalAmount(selectedRows[0]?.total_amount);
      setSebon(selectedRows[0]?.sebon_charge);
      setDpCharge(Number(selectedRows[0]?.dp_charge));
      setQuantity(String(selectedRows[0]?.units));

      setSebonChargePct(Number(selectedRows[0]?.sebon_charge_pct));

      setRows([
        {
          sn: 1,
          bank_name: "",
          bank_id: null,
          bank_account: 0,
          txn_type: "fund_transfer",
          payment_id: "",
          txn_amount: selectedRows
            .map((item) => item.total_amount)
            .reduce((acc, curr) => acc + curr, 0)
            .toFixed(2),
          txn_charge: "",
        },
      ]);
    }
  }, [selectedRows]);

  // useEffect(() => {
  //   if (stockTransactionListByDateSuccess) {
  //     setDisplayData(
  //       stockTransactionListDataByDate?.responseData?.results ?? []
  //     );
  //   }
  // }, [stockTransactionListByDateSuccess, stockTransactionListDataByDate]);

  useEffect(() => {
    if (stockTransactionListDataByDate?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (stockTransactionListDataByDate?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [stockTransactionListDataByDate]);

  useEffect(() => {
    if (brokerData?.responseData) {
      const formattedOptions = brokerData.responseData.map((broker) => ({
        label: `${broker.broker_name} (${broker.broker_code})`,
        value: broker.broker_code,
      }));
      setBrokerCodeDropdown(formattedOptions);
    }
  }, [brokerData]);

  useEffect(() => {
    const fetchBankDetails = async () => {
      try {
        const response = await axiosInstance.get(
          "/accounting/api/v1/banks/bank-balance-list/"
        );
        if (response.data.isSuccess) {
          const options = response.data.responseData
            .filter((bank) =>
              bank.bank_accounts.some((account) => account.CURRENT)
            )
            .map((bank) => ({
              value: bank.id,
              label: bank.bank_name,
            }));
          setBankOptions(options);
          setAllBanks(response?.data?.responseData);
        }
      } catch (error) {
        console.error("Error fetching bank details:", error);
      }
    };

    fetchBankDetails();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        ...selectedRow,
        rate,
        base_price: basePrice,
        commission_amount: commissionRate,
        capital_gain_tax: capitalGainTax,
        effective_rate: effectiveRate,
        total_amount: totalAmount,
        units: quantity,
        dp_charge: dpCharge,
        sebon_charge: sebon,
      };

      patchStockDetails(updatedData, {
        onSuccess: () => {
          setRows([
            {
              sn: 1,
              bank_name: "",
              bank_id: null,
              bank_account: 0,
              txn_type: "fund_transfer",
              payment_id: "",
              txn_amount: null,
              txn_charge: "",
            },
          ]);

          setSuccessMsgs("Stock Transaction updated successfully.");
          setSnackbarSuccessOpen(true);
        },

        onError: (error) => {
          setSnackbarErrorOpen(true);
          if (axios.isAxiosError(error) && error.response) {
            setErrorMsgs(
              error.response.data.rate
                ? error.response.data.rate[0]
                : error.response.data.base_price
                ? error.response.data.base_price[0]
                : error.response.data.capital_gain_tax
                ? error.response.data.capital_gain_tax[0]
                : error.response.data.total_amount
                ? error.response.data.total_amount[0]
                : "Error updating Stock Transaction."
            );
          } else {
            setErrorMsgs("Error updating Stock Transaction.");
          }
        },
      });
    } catch (error) {
      setErrorMsgs("Error updating Stock Transaction.");
      setSnackbarErrorOpen(true);
    }
  };

  const handleStockSettlementDetails = async (data: SettlementList) => {
    const tempData = selectedRows?.map((item) => item.id);
    if (tempData.length === 0) {
      setSnackbarErrorOpen(true);
      setErrorMsgs("You must select at least one row.");
      return;
    }

    if (uploadDocument && uploadDocument.size > 1 * 1024 * 1024) {
      setSnackbarErrorOpen(true);
      setErrorMsgs("File size exceeds 1MB limit.");
      return;
    }

    const formData = getValues();
    // In case of multiple rows for payment details, but we only need the first row for now
    const updatedRows = {
      bank_name: rows[0].bank_name,
      bank_id: rows[0].bank_id,
      bank_account: rows[0].bank_account,
      txn_type: rows[0].txn_type,
      payment_id: rows[0].payment_id,
      txn_amount: rows[0].txn_amount,
      txn_charge: Number(rows[0].txn_charge),
    };

    const totalChequeAmount = rows.reduce(
      (sum, row) => sum + Number(row.txn_amount),
      0
    );

    const totalAmount = selectedRows
      .map((item) => item.total_amount)
      .reduce((acc, curr) => acc + curr, 0)
      .toFixed(2);

    if (Number(totalChequeAmount) !== Number(totalAmount)) {
      setErrorMsgs(
        `Total cheque amount (${totalChequeAmount}) 
         must equal total amount (${totalAmount}).`
      );
      setSnackbarErrorOpen(true);
      return;
    }

    const totalSelectedRows = selectedRows.map((item) => item.id);
    try {
      await createSettlementTransactionData(
        {
          payment_details: updatedRows,
          txn_ids: totalSelectedRows || [],
          settlement_date: dayjs(formData.transaction_date).format(
            "YYYY-MM-DD"
          ),
          narration: data.narration,
        },
        {
          onSuccess: () => {
            const formData = new FormData();
            // if(uploadDocument && uploadDocument.size > 0){
            formData.append("attached_file", uploadDocument);
            // }
            selectedRows.forEach((item) => {
              formData.append("transaction_list", item.id);
            });

            // {uploadDocument && uploadDocument.size > 0 && (
            StockAttachmentFile(formData);
            // )}

            reset();
            setSelectedRows([]);
            setResetCheckBox(true);
            setRows([
              {
                sn: 1,
                bank_name: "",
                bank_id: null,
                bank_account: 0,
                txn_type: "fund_transfer",
                payment_id: "",
                txn_amount: null,
                txn_charge: "",
              },
            ]);
            setSuccessMsgs(
              "Stock Transaction Settlement Entry Request has been submitted successfully."
            );
            setSnackbarSuccessOpen(true);
          },
          onError: (error) => {
            setSnackbarErrorOpen(true);

            if (axios.isAxiosError(error) && error.response) {
              const errorData = error.response.data;
              setErrorMsgs(
                errorData.details
                  ? errorData.details[0]
                  : errorData?.payment_details.bank_name
                  ? "Bank Name may not be null."
                  : errorData?.payment_details.bank_account
                  ? "Bank Account may not be null."
                  : errorData?.payment_details.txn_type
                  ? "Payment Method may not be null."
                  : errorData?.payment_details.payment_id
                  ? "Cheque/Payment ID may not be null."
                  : errorData?.payment_details.txn_amount
                  ? "Amount may not be null."
                  : errorData?.settlement_date
                  ? "Settlement Date may not be null."
                  : "Error submitting Stock Transaction Settlement Entry."
              );
            }
          },
        }
      );
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  const handleRowChange = (index: number, field: string, value: any) => {
    setRows((prevRows) => {
      const updatedRows = [...prevRows];

      if (field === "bank_name") {
        const selectedBank = AllBanks.find((bank) => bank.id === value?.value);

        updatedRows[index][field] = value ? value.label : "";
        updatedRows[index]["bank_id"] = value ? value.value : undefined;

        updatedRows[index]["bank_account"] = undefined;

        setBankInitial(selectedBank?.bank_initials || "");
        // const currentAccounts = selectedBank?.bank_accounts?.CURRENT || [];
        const currentAccounts =
          selectedBank?.bank_accounts?.filter((account) => account?.CURRENT) ||
          [];

        setCurrentAccounts(currentAccounts);
      } else if (field === "bank_account") {
        updatedRows[index][field] = value ? value : "";
      } else {
        updatedRows[index][field] = value;
      }

      // Add cheque-related fields only if "cheque" is selected
      // if (field === "txn_type" && value === "cheque") {
      //   updatedRows[index]["cheque_date"] =
      //     updatedRows[index]["cheque_date"] || "";
      //   updatedRows[index]["cheque_number"] =
      //     updatedRows[index]["cheque_number"] || "";
      // }

      return updatedRows;
    });
  };

  const handleLoad = (data) => {
    // setId(data.id || "");
    if (data?.startDate && data?.endDate) {
      const fromDate = new Date(data?.startDate);
      const toDate = new Date(data?.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      if (formattedFromDate && formattedToDate) {
        setSearchData({
          from_date: formattedFromDate,
          to_date: formattedToDate,
        });
        setPagination({ pageIndex: 0, pageSize: 10 });
        setSelectedRows([]);
      }
      // setLoadClicked(true);
    }
  };

  const handleDeleteClick = (index: number) => {
    if (rows.length === 1) return;
    const updatedRows = rows.filter((_, i) => i !== index);
    setRows(updatedRows.map((row, idx) => ({ ...row, sn: idx + 1 })));
  };

  const handleReset = () => {
    setSearch("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setPagination({ pageIndex: 0, pageSize: 10 });
    setBroker("Select Broker");
    setTxnType("all");
    // refetchStockTransactionListByDate();
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearch(value);
      setValue("search", value);
      setSelectedRows([]);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [setValue]
  );

  return (
    <>
      <Box sx={{ mt: 2 }}>
        <HeaderDesc title="Stock Settlement" />
        <Box sx={{ width: "100%", display: "flex", gap: 3, marginTop: 2 }}>
          <SearchText
            title="Search"
            // {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            // onClick={handleSubmit(handleLoad)}
          />
          <Box
            component="form"
            onSubmit={handleSubmit(handleLoad)}
            sx={{ mt: -2.5 }}
          >
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
            />
          </Box>
          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            my: 2,
          }}
        >
          <Box>
            <FormControl
              size="small"
              sx={{ marginRight: 2, padding: 0, maxHeight: "40px" }}
            >
              <Select
                autoWidth
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: "250px",
                      maxWidth: "auto",
                      overflowY: "auto",
                    },
                  },
                }}
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={broker}
                onChange={handleChangeBrokerCode}
                size="small"
                IconComponent={() => null}
                renderValue={(selected) => (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <TuneIcon sx={{ color: "#616161", cursor: "pointer" }} />
                    {selected}
                    <ArrowDropDownIcon
                      sx={{ color: "#616161", cursor: "pointer" }}
                    />
                  </Box>
                )}
                variant="outlined"
                sx={{
                  mt: 1,
                  borderBlockColor: "white",
                  borderRadius: "24px",
                  backgroundColor: theme.palette.primary.light,
                  "& .MuiOutlinedInput-notchedOutline": {
                    border: "none",
                  },
                  "& .MuiOutlinedInput-input": {
                    ml: "6px",
                  },
                }}
              >
                {brokerCodeDropdown.map((option) => (
                  <MenuItem
                    sx={{ maxHeight: "40px" }}
                    key={option.value}
                    value={option.value}
                  >
                    {option.value === " " ? "Select Broker" : option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <DropdownWithIcon
              options={txnOptions}
              value={txnType}
              onChange={handleChangeTxnType}
            />
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/stock_transactions/all-stock-transaction/?is_settlement=false&from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&page=${
              pagination.pageIndex + 1
            }&broker_code=${
              broker === "Select Broker" ? "" : broker
            }&txn_type=${
              txnType === "all" ? "" : txnType
            }&per_page=${pageSize}&search=${search}`}
            filename="Stock Transaction Settlement List.csv"
          />
        </Box>
        <Box>
          {stockTransactionListDataByDate?.responseData?.results?.length > 0 ? (
            <Box
              sx={{
              }}
            >
              <PostingTable
                columns={SettlementTableColumns}
                data={stockTransactionListDataByDate?.responseData?.results || []}
                setSelectedRows={setSelectedRows}
                pagination={pagination}
                setPagination={setPagination}
                next={next}
                prev={prev}
                pageCount={totalPageCount}
                resetSelectionTrigger={resetCheckbox}
                setPageSize={setPageSize}
              />
            </Box>
          ) : (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                mt: 5,
              }}
            >
              <Empty
                imageStyle={{ height: 150, width: 150 }}
                description="No Data Available"
              />
              <Typography
                onClick={handleReset}
                sx={{
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reset Filters
              </Typography>
            </Box>
          )}
        </Box>

        {selectedRows.length === 1 && (
          <Box>
            <Box
              sx={{
                mt: 3,
              }}
            >
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    border: "1px solid",
                    borderRadius: 2,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      p: 2,
                    }}
                  >
                    <Typography
                      sx={{
                        lineHeight: "17px",
                        borderColor: theme.palette.primary.dark,
                        fontSize: "16px",
                        fontWeight: 500,
                        color: "#000000",
                        padding: 1,
                      }}
                    >
                      {selectedRows[0]?.txn_id}
                    </Typography>

                    <Typography
                      sx={{
                        flexDirection: "row-reverse",
                        cursor: "pointer",
                        color: theme.palette.secondary.main,
                        fontWeight: "medium",
                      }}
                      onClick={handleEditToggle}
                    >
                      {isEditing ? "Cancel Edit" : "Edit Details"}
                    </Typography>
                  </Box>
                  <Divider />
                  <TableContainer component={Paper}>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 500 }}>
                            Company Name
                          </TableCell>
                          <TableCell>{selectedRows[0]?.stock_code}</TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>
                            Quantity
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <TextField
                                size="small"
                                sx={{ width: "100%" }}
                                value={quantity}
                                // onChange={(e) => setQuantity(e.target.value)}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  const regex = /^\d*\.?\d{0,2}$/;
                                  if (regex.test(value)) {
                                    setQuantity(value);
                                  }
                                }}
                              />
                            ) : quantity ? (
                              new Intl.NumberFormat("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }).format(parseFloat(quantity))
                            ) : (
                              "0.00"
                            )}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>Rate</TableCell>
                          <TableCell>
                            {isEditing ? (
                              <TextField
                                size="small"
                                sx={{ width: "100%" }}
                                value={rate}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  const regex = /^\d*\.?\d{0,2}$/;
                                  if (regex.test(value)) {
                                    setRate(value);
                                  }
                                }}
                              />
                            ) : rate ? (
                              new Intl.NumberFormat("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }).format(parseFloat(rate))
                            ) : (
                              "0.00"
                            )}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 500 }}>
                            Base Price
                          </TableCell>
                          <TableCell>
                            {basePrice ? basePrice.toLocaleString() : 0.0}
                          </TableCell>

                          <TableCell sx={{ fontWeight: 500 }}>
                            Broker Charge
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <TextField
                                size="small"
                                sx={{ width: "100%" }}
                                value={commissionRate}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  const regex = /^\d*\.?\d{0,2}$/;
                                  if (regex.test(value)) {
                                    setCommissionRate(value);
                                  }
                                }}
                              />
                            ) : commissionRate ? (
                              parseFloat(commissionRate).toLocaleString()
                            ) : (
                              0
                            )}
                          </TableCell>

                          <TableCell sx={{ fontWeight: 500 }}>
                            SEBON Charge
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <TextField
                                size="small"
                                sx={{ width: "100%" }}
                                value={sebon}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  const regex = /^\d*\.?\d{0,2}$/;
                                  if (regex.test(value)) {
                                    setSebon(value);
                                  }
                                }}
                                inputProps={{
                                  readOnly: false,
                                }}
                              />
                            ) : sebon ? (
                              parseFloat(sebon).toLocaleString()
                            ) : (
                              0
                            )}
                          </TableCell>
                        </TableRow>

                        <TableRow>
                          <TableCell sx={{ fontWeight: 500 }}>
                            DP Charge
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <TextField
                                size="small"
                                sx={{ width: "100%" }}
                                value={dpCharge}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  const regex = /^\d*\.?\d{0,2}$/;
                                  if (regex.test(value)) {
                                    setDpCharge(value);
                                  }
                                }}
                              />
                            ) : dpCharge ? (
                              parseFloat(dpCharge).toLocaleString()
                            ) : (
                              0
                            )}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>
                            Capital Gain Tax
                          </TableCell>
                          <TableCell>
                            {isSellTransaction && isEditing ? (
                              <TextField
                                size="small"
                                sx={{ width: "100%" }}
                                value={capitalGainTax}
                                onChange={(e) =>
                                  setCapitalGainTax(e.target.value)
                                }
                              />
                            ) : capitalGainTax ? (
                              parseFloat(capitalGainTax).toLocaleString()
                            ) : (
                              0
                            )}
                          </TableCell>
                          <TableCell sx={{ fontWeight: 500 }}>
                            Total Payable
                          </TableCell>
                          <TableCell>
                            {selectedRow?.total_amount
                              ? totalAmount.toLocaleString("en-US", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })
                              : 0.0}
                          </TableCell>
                        </TableRow>
                        <TableRow></TableRow>
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              </Box>
              {isEditing && (
                <Box
                  sx={{
                    mt: 1,
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 2,
                  }}
                >
                  <RoundedButton title1="Save" onClick1={handleSave} />
                </Box>
              )}
            </Box>
          </Box>
        )}
        {selectedRows.length > 0 && (
          <Box>
            <Box sx={{ width: "50px", mt: 3, mb: 1 }}>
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
                Settlement Date
              </Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "end",
                gap: 2,
              }}
            >
              <Box sx={{ margin: 0, padding: 0 }}>
                <TransactionDateField
                  control={control}
                  dateLabel1="Settlement Date"
                />
              </Box>

              <Box sx={{}}>
                <TypographyLabel title="Upload Document (Limit: 1MB)" />
                <Button
                  variant="outlined"
                  component="label"
                  size="small"
                  sx={{
                    //  width: "200px",
                    // height: "auto",
                    padding: "4px 8px",
                    backgroundColor: theme.palette.grey[100],

                    color: theme.palette.primary[800],
                    textTransform: "none",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  <UploadIcon />{" "}
                  {uploadDocument ? uploadDocument.name : "Choose File"}
                  <Input
                    type="file"
                    inputProps={{
                      accept: ".pdf,.csv,.xlsx,.jpg,.jpeg,.png,.svg,.webp",
                    }}
                    onChange={(e) => {
                      const target = e.target as HTMLInputElement;
                      if (target.files && target.files.length > 0) {
                        setUploadDocument(target.files[0]);
                      } else {
                        setUploadDocument(null);
                      }
                    }}
                    sx={{ display: "none" }}
                  />
                </Button>
              </Box>
            </Box>

            <Box className="Check-details">
              <Box sx={{ mt: 2, mb: 1 }}>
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
                  Payment Details
                </Typography>
              </Box>

              <Table
                sx={{
                }}
              >
                <TableHead>
                  <TableRow>
                    {columns?.map((item, index) => (
                      <DefTableCell
                        key={index}
                        sx={{
                          width: item.width,
                          p: 1.5,
                          textAlign:
                            index === 2 || index === 3 ? "start" : "start",
                        }}
                      >
                        {item.label}
                      </DefTableCell>
                    ))}
                    <DefTableCell
                      sx={{
                        p: 1,
                      }}
                    ></DefTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {Object.keys(row)
                        .filter(
                          (field) =>
                            field !== "bank_id" &&
                            // Exclude cheque fields unless txn_type is 'cheque'
                            (row.txn_type === "cheque" ||
                              (field !== "cheque_date" &&
                                field !== "cheque_no"))
                        )
                        .map((field, cellIndex) => (
                          <DefTableCell
                            key={cellIndex}
                            sx={{
                              border: "1px solid #ccc",
                              textAlign:
                                cellIndex === 0
                                  ? "center"
                                  : cellIndex === 2 || cellIndex === 3
                                  ? "start"
                                  : "start",
                            }}
                          >
                            {cellIndex === 0 ? (
                              row.sn
                            ) : cellIndex === 1 ? (
                              <Autocomplete
                                size="medium"
                                value={
                                  BankOptions.find(
                                    (option) => option.label === row[field]
                                  ) || null
                                }
                                onChange={(event, newValue) =>
                                  handleRowChange(
                                    rowIndex,
                                    "bank_name",
                                    newValue
                                  )
                                }
                                options={BankOptions}
                                getOptionLabel={(option) => option.label}
                                renderInput={(params) => (
                                  <TextField {...params} variant="outlined" />
                                )}
                              />
                            ) : cellIndex === 2 ? (
                              <Autocomplete
                                size="medium"
                                value={
                                  CurrentAccounts.find(
                                    (account) =>
                                      account?.CURRENT?.account_id ===
                                      row["bank_account"]
                                  )
                                    ? {
                                        id: row["bank_account"],
                                        label: `(${bankInitials}) ${
                                          CurrentAccounts.find(
                                            (account) =>
                                              account?.CURRENT?.account_id ===
                                              row["bank_account"]
                                          )?.CURRENT?.account_number || ""
                                        }`,
                                      }
                                    : null
                                }
                                onChange={(event, newValue) => {
                                  handleRowChange(
                                    rowIndex,
                                    "bank_account",
                                    newValue ? newValue.id : null
                                  );
                                }}
                                options={CurrentAccounts?.map((account) => ({
                                  id: account?.CURRENT?.account_id,
                                  label: `(${bankInitials}) ${
                                    account?.CURRENT?.account_number || "N/A"
                                  }`,
                                }))}
                                getOptionLabel={(option) => option.label || ""}
                                isOptionEqualToValue={(option, value) => {
                                  return option?.id === value?.id;
                                }}
                                renderInput={(params) => (
                                  <TextField {...params} variant="outlined" />
                                )}
                              />
                            ) : cellIndex === 3 ? (
                              <Select
                                sx={{ width: "100%" }}
                                size="medium"
                                value={row[field]}
                                inputProps={{
                                  readOnly: false,
                                  disableUnderline: true,
                                }}
                                onChange={(e) =>
                                  handleRowChange(
                                    rowIndex,
                                    field,
                                    e.target.value
                                  )
                                }
                              >
                                <MenuItem value="cheque">Cheque</MenuItem>
                                <MenuItem selected value="fund_transfer">
                                  Fund Transfer
                                </MenuItem>
                              </Select>
                            ) : (
                              // : row.txn_type === "cheque" &&
                              //   cellIndex === 4 &&
                              //   field === "cheque_date" ? (
                              //   <LocalizationProvider dateAdapter={AdapterDayjs}>
                              //     <Box sx={{ margin: 0, padding: 0 }}>
                              //       <Controller
                              //         name={`settlement_list.${rowIndex}.cheque_date`}
                              //         control={control}
                              //         render={({ field: controllerField }) => (
                              //           <DatePicker
                              //             {...controllerField}
                              //             sx={{
                              //               width: "100%",
                              //               "& .MuiSvgIcon-root": {
                              //                 width: "16px",
                              //                 height: "16px",
                              //               },
                              //             }}
                              //             slotProps={{
                              //               textField: { size: "medium" },
                              //             }}
                              //             value={
                              //               controllerField.value
                              //                 ? dayjs(controllerField.value)
                              //                 : null
                              //             }
                              //             onChange={(date) => {
                              //               const formattedDate = date
                              //                 ? dayjs(date).format("YYYY-MM-DD")
                              //                 : null;
                              //               handleRowChange(
                              //                 rowIndex,
                              //                 "cheque_date",
                              //                 formattedDate
                              //               );
                              //               controllerField.onChange(
                              //                 formattedDate
                              //               );
                              //             }}
                              //           />
                              //         )}
                              //       />
                              //     </Box>
                              //   </LocalizationProvider>
                              // ) : row.txn_type === "cheque" &&
                              //   cellIndex === 5 &&
                              //   field === "cheque_no" ? (
                              //   <TextField
                              //     fullWidth
                              //     size="medium"
                              //     value={row.cheque_no || ""}
                              //     onChange={(e) =>
                              //       handleRowChange(
                              //         rowIndex,
                              //         "cheque_no",
                              //         e.target.value
                              //       )
                              //     }
                              //   />
                              // )
                              <TextField
                                fullWidth
                                size="medium"
                                // value={row[field] === 0 ? "" : row[field]}
                                value={row[field]}
                                onChange={(e) =>
                                  handleRowChange(
                                    rowIndex,
                                    field,
                                    e.target.value
                                  )
                                }
                                inputProps={{
                                  readOnly: cellIndex === 5,
                                  style: {
                                    textAlign:
                                      cellIndex === 3
                                        ? "start"
                                        : cellIndex === 0
                                        ? "center"
                                        : "start",
                                  },
                                }}
                              />
                            )}
                          </DefTableCell>
                        ))}
                      <DefTableCell sx={{ textAlign: "center" }}>
                        <IconButton onClick={() => handleDeleteClick(rowIndex)}>
                          <DeleteOutlined />
                        </IconButton>
                      </DefTableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <DefTableCell
                      sx={{
                        p: 1,
                        textAlign: "center",
                        border: "1px solid #ccc",
                      }}
                    >
                      <IconButton
                        onClick={() => {
                          // For now we only need one row for payment details
                          // setRows([
                          //   ...rows,
                          //   {
                          //     sn: rows.length + 1,
                          //     bank_name: "",
                          //     bank_id: null,
                          //     bank_account: 0,
                          //     txn_type: "fund_transfer",
                          //     payment_id: "",
                          //     txn_charge: "",
                          //     txn_amount: null,
                          //   },
                          // ]);
                        }}
                        sx={{
                          bgcolor: theme.palette.primary[1100],
                          color: "#fff",
                          p: 0,
                          "&:hover": {
                            bgcolor: theme.palette.secondary.main,
                          },
                        }}
                      >
                        <Add sx={{ fontSize: "1.2rem" }} />
                      </IconButton>
                    </DefTableCell>
                    <DefTableCell></DefTableCell>

                    {[...Array(columns.length - 1)].map((_, index) => (
                      <DefTableCell
                        key={index}
                        sx={{ border: "1px solid #ccc" }}
                      ></DefTableCell>
                    ))}
                  </TableRow>
                  <TableRow
                    sx={{
                      bgcolor: theme.palette.background.light,
                      borderBottom: "none",
                    }}
                  ></TableRow>
                </TableBody>
              </Table>
            </Box>

            <Box sx={{ mt: 2 }}>
              <TypographyLabel title="Narration" />
              <Controller
                name="narration"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="medium"
                    sx={{ width: "200px" }}
                    multiline
                    minRows={2}
                    placeholder="Remarks"
                  />
                )}
              />
            </Box>
            <RoundedButton
              title1="COMPLETE SETTLEMENT"
              onClick1={handleSubmit(handleStockSettlementDetails)}
              loading={PendingSettlementTrxn}
            />
          </Box>
        )}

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
    </>
  );
}

import React, { useState, useCallback, useMemo, useEffect } from "react";
import axios from "axios";
import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { Empty } from "antd";
import TuneIcon from "@mui/icons-material/Tune";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

import debounce from "utils/Debounce";
import { isEmptyValue } from "utils/EmptyValue";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DateField from "components/DateFilter/DateField";
import DropdownWithIcon from "components/Button/DropDown";
import ExportButton from "components/Button/ExportButton";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import { SettlementTableHeaders } from "constants/Stock Transaction/SettlementTable";
import {
  useGetAllPendingStockTransaction,
  useGetBrokerListDate,
  usePostApproveStockTransaction,
  usePostRejectStockTransaction,
} from "services/Stock Transaction/StockTransactionService";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface StockTransaction extends SettlementTableHeaders {
  subRows?: SettlementTableHeaders[];
}

const txnOptions = [
  { value: "all", label: "All" },
  { value: "purchase", label: "Purchase" },
  { value: "sell", label: "Sell" },
];

const StockTransactionPosting = () => {
  const theme = useTheme();
  const { control, handleSubmit, setValue, reset } = useForm<FormData>({
    defaultValues: {
      remarks: "",
      id: "",
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [txnType, setTxnType] = useState<string>("all");
  const [searchValue, setSearchValue] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [broker, setBroker] = useState<string>("Select Broker");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [displayData, setDisplayData] = useState<StockTransaction[]>([]);
  const [brokerCodeDropdown, setBrokerCodeDropdown] = useState<any[]>([]);

  const [selectedTransactions, setSelectedTransactions] = useState<
    StockTransaction[]
  >([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: brokerData } = useGetBrokerListDate();
  const { data: pendingStockTransactionData } =
    useGetAllPendingStockTransaction(
      searchData.from_date,
      searchData.to_date,
      searchValue,
      pagination.pageIndex + 1,
      broker === "Select Broker" ? "" : broker,
      txnType === "all" ? "" : txnType,
      pageSize
    );

  const {
    mutate: PostStockTransaction,
    isPending: PendingPostStockTransaction,
  } = usePostApproveStockTransaction();

  const { mutate: RejectPendingStockTransaction } =
    usePostRejectStockTransaction();

  const totalPageCount = Math.ceil(
    pendingStockTransactionData?.responseData?.count / pageSize
  );

  useEffect(() => {
    if (pendingStockTransactionData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (pendingStockTransactionData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [pendingStockTransactionData]);

  useEffect(() => {
    if (brokerData?.responseData) {
      const formattedOptions = brokerData.responseData.map((broker) => ({
        label: `${broker.broker_name} (${broker.broker_code})`,
        value: broker.broker_code,
      }));
      setBrokerCodeDropdown(formattedOptions);
    }
  }, [brokerData]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }

    const selectedIds = row.original.id;
    const payload = {
      transaction_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    PostStockTransaction(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `Stock ${row.original.txn_type} Posting of ${row.original.stock_code} Approved Successfully.`
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.detail
              ? error.response.data.detail
              : error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting transactions."
          );
        }
      },
    });
    setRemarks((prev) => {
      const newRemarks = { ...prev };
      delete newRemarks[row.original.id];
      return newRemarks;
    });
  };

  const handleRejectTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      transaction_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectPendingStockTransaction(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSuccessMessage(
          `Stock ${row.original.txn_type} Posting of ${row.original.stock_code} Rejected Successfully.`
        );
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Rejecting Stock transactions.");
      },
    });

    setRemarks((prev) => {
      const newRemarks = { ...prev };
      delete newRemarks[row.original.id];
      return newRemarks;
    });
  };

  const handlePostTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }

    if (isEmptyValue(data.remarks)) {
      setErrorMessage("Please Enter Remarks");
      setErrorbarOpen(true);
      return;
    }

    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      transaction_ids: selectedIds,
      remarks: data.remarks,
    };

    PostStockTransaction(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSuccessMessage("Stock Transaction Posting Approved Successfully.");

        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (axios.isAxiosError(error) && error.response) {
          console.log("object", error.response);
          setErrorMessage(
            error.response.data.detail
              ? error.response.data.detail
              : error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting transactions."
          );
        }
      },
    });
  };

  const handleLoad = (data) => {
    setSearchValue(data.id || "");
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
        setPagination({
          pageIndex: 0,
          pageSize: 10,
        });
      }
    }
  };
  useEffect(() => {
    if (pendingStockTransactionData?.responseData?.results) {
      setDisplayData(pendingStockTransactionData?.responseData?.results);
    } else {
      setDisplayData([]);
    }
  }, [pendingStockTransactionData]);

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };
  const handleRowSelect = (row: StockTransaction) => {
    setSelectedTransactions((prev) => {
      const isSelected = prev.some((r) => r.id === row.id);
      if (isSelected) {
        return prev.filter((r) => r.id !== row.id);
      } else {
        return [...prev, row];
      }
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTransactions(displayData);
    } else {
      setSelectedTransactions([]);
    }
  };

  const handleChangeTxnType = (e: SelectChangeEvent<typeof txnType>) => {
    setTxnType(e.target.value);
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
  };

  const handleChangeBrokerCode = (e: SelectChangeEvent<typeof broker>) => {
    setBroker(e.target.value);
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
  };

  const renderExpandedRow = (row: any) => (
    <Box display="flex" alignItems="center">
      <TextField
        label="Enter Remarks"
        variant="outlined"
        size="small"
        value={remarks[row.original.id] || ""}
        onChange={(e) => handleRemarkChange(row.original.id, e.target.value)}
        sx={{ ml: 2 }}
      />

      <IconButton
        sx={{ ml: 1 }}
        onClick={() => handleApproveTransaction(row)}
        disabled={!remarks[row.original.id]?.trim()}
      >
        <CheckIcon
          style={{ color: remarks[row.original.id]?.trim() ? "green" : "gray" }}
        />
      </IconButton>
      <IconButton
        sx={{ ml: 1 }}
        onClick={() => handleRejectTransaction(row)}
        disabled={!remarks[row.original.id]?.trim()}
      >
        <CloseIcon
          style={{ color: remarks[row.original.id]?.trim() ? "red" : "gray" }}
        />
      </IconButton>
    </Box>
  );

  const handleReset = () => {
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
    setSearchValue("");
    setSearchData(null);
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setTxnType("all");
    setBroker("Select Broker");
    // pendingStockTransactionRefetch();
    reset();
  };

  const debouncedSetValue = useCallback(
    debounce((value) => {
      setSearchValue(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [setValue]
  );

  const columns = useMemo(
    () => [
      {
        accessorKey: "select",
        header: () => (
          <IndeterminateCheckbox
            {...{
              checked:
                displayData.length > 0 &&
                selectedTransactions.length === displayData.length,
              indeterminate:
                selectedTransactions.length > 0 &&
                selectedTransactions.length < displayData.length,
              onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                handleSelectAll(e.target.checked),
            }}
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={selectedTransactions.some((r) => r.id === row.original.id)}
            onChange={() => handleRowSelect(row.original)}
          />
        ),
      },
      {
        accessorKey: "stock_code",
        header: "Symbol",
      },
      {
        accessorKey: "broker_code",
        header: "Broker Code",
      },
      {
        accessorKey: "txn_type",
        header: "Type",
        cell: (data) => (
          <Typography sx={{ fontSize: "14px", textTransform: "capitalize" }}>
            {data.row.original.txn_type}
          </Typography>
        ),
      },
      {
        accessorKey: "transaction_date",
        header: "Transaction Date",
        cell: (data) => (
          <Typography sx={{ fontSize: "14px", textTransform: "capitalize" }}>
            {data.row.original.transaction_date.split("T")[0] ?? "-"}
          </Typography>
        ),
      },
      {
        accessorKey: "units",
        header: "Units",
        cell: (data) => (
          <Typography sx={{ fontSize: "14px" }}>
            {data.row.original.units
              ? data.row.original.units.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : ""}
          </Typography>
        ),
      },

      {
        accessorKey: "rate",
        header: "Rate",
        cell: (data) => (
          <Typography sx={{ fontSize: "14px" }}>
            {data.row.original.rate
              ? data.row.original.rate.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : ""}
          </Typography>
        ),
      },
      {
        accessorKey: "base_price",
        header: "Base Price",
        cell: (data) => (
          <Typography sx={{ fontSize: "14px" }}>
            {data.row.original?.base_price.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        accessorKey: "commission_amount",
        header: "Broker Charge",
        cell: (data) => (
          <Typography
            sx={{
              fontSize: "14px",
              textAlign: "right",
              width: { md: "100%", lg: "65%" },
            }}
          >
            {data.row.original.commission_amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        accessorKey: "sebon_charge",
        header: "SEBON Charge",
        cell: (data) => (
          <Typography
            sx={{
              fontSize: "14px",
              textAlign: "right",
              width: { md: "100%", lg: "65%" },
            }}
          >
            {data.row.original.sebon_charge.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        accessorKey: "dp_charge",
        header: "DP Charge",
      },
      {
        accessorKey: "capital_gain_tax",
        header: "CGT",
      },
      {
        accessorKey: "total_amount",
        header: "Total Amount",
        cell: (data) => (
          <Typography
            sx={{
              fontSize: "14px",
              textAlign: "right",
              width: { md: "100%", lg: "65%" },
            }}
          >
            {data.row.original.total_amount
              ? data.row.original.total_amount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : ""}
          </Typography>
        ),
      },
      {
        header: "Entered By",
        accessorKey: "entered_by",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textTransform: "capitalize",
              }}
            >
              {data.row.original?.entered_by || "-"}
            </Typography>
          );
        },
      },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <>
      <SuccessBar
        snackbarOpen={snackbarOpen}
        message={successMessage}
        setSnackbarOpen={setSnackbarOpen}
      />
      <ErrorBar
        snackbarOpen={errorbarOpen}
        message={errorMessage}
        setSnackbarOpen={setErrorbarOpen}
      />
      <Box
        sx={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 1 }}
      >
        <HeaderDesc title="Stock Transactions Posting List" />
        <Box
          sx={{
            mt: 1,
            width: "100%",
            display: "flex",
            alignItems: "end",
            gap: 3,
          }}
        >
          <SearchText
            title="Search"
            // {...register("id")}
            onChange={(e) => debouncedSetValue(e.target.value)}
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
            baseURL={`/accounting/api/v1/stock_transactions/all-pending-stock-transaction/?search=${searchValue}&from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&page=${
              pagination.pageIndex + 1
            }&broker_code=${
              broker === "Select Broker" ? "" : broker
            }&txn_type=${
              txnType === "all" ? "" : txnType
            }&per_page=${pageSize}`}
            filename="StockTransactionPostingList.csv"
          />
        </Box>

        <Box>
          {pendingStockTransactionData?.responseData?.results?.length > 0 ? (
            <TableComponent
              data={pendingStockTransactionData?.responseData?.results ?? []}
              columns={columns}
              renderExpandedRow={renderExpandedRow}
              setSelectedRows={handleRowSelect}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
            />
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
        {selectedTransactions.length > 0 && (
          <Box sx={{ mt: 1 }}>
            <Box sx={{ width: "50px", mb: 0.5 }}>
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
                Bulk Posting
              </Typography>
            </Box>
            <Box sx={{ mt: 0, mb: 0 }}>
              <TypographyLabel title="Remarks" />
              <Controller
                name="remarks"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    sx={{ width: "200px" }}
                    multiline
                    minRows={1}
                    placeholder="Enter Remarks"
                  />
                )}
              />
            </Box>
            <Box sx={{ mt: 1 }}>
              <RoundedButton
                title1="Approve"
                onClick1={handleSubmit(handlePostTransaction)}
                loading={PendingPostStockTransaction}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default StockTransactionPosting;

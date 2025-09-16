import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import axios from "axios";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  TextField,
  Autocomplete,
  Typography,
  useTheme,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableCellProps,
  TableHead,
  TableRow,
  styled,
  Divider,
  Select,
  MenuItem,
} from "@mui/material";
import { Empty } from "antd";
import Add from "@mui/icons-material/Add";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import { axiosInstance } from "config/axiosInstance";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DateField from "components/DateFilter/DateField";
import ExportButton from "components/Button/ExportButton";
import ReceiptTable from "components/Table/TanstackTable";
import { PostingTable } from "components/Table/PostingTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TransactionDateField from "components/DateField/TransactionDate";
import { DividentSettlementTableColumns } from "constants/Dividends/DividendsSettlementTable";
import {
  useGetDividendList,
  usePatchDividendDetails,
  usePostDividendSettlementCreate,
} from "services/Dividend/DividendService";

export interface DividendSettlementData {
  id: number;
  scheme_name: string;
  stock_name: string;
  eligible_share_units: string;
  bonus_percentage: string;
  cash_percentage: string;
  book_closure_date: string;
  dividend_timing: string;
  created_at: string;
  updated_at: string;
  tax_amount: number;
  total_percentage: number;
  stock_symbol: string;
  cash_amount: number;
  bonus_units: number;
  receivable_amount: number;
  narration: string;
}
interface RowData {
  sn: number;
  bank_name: string;
  bank_name_id?: number;
  bank_account: number;
  amount: number;
  txn_type: string;
  payment_id: string;
}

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
    width: "20%",
  },
  {
    label: "Cheque / Payment ID",
    width: "20%",
  },
  {
    label: "Amount",
    width: "20%",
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

const schema = yup
  .object()
  .shape({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    transaction_date: yup.mixed(),
    narration: yup.string().optional(),
    schemaN: yup.string().optional(),
  })
  .required();

const DividendSettlement = () => {
  const theme = useTheme();

  const { handleSubmit, reset, control, getValues, setValue } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
      transaction_date: dayjs(),
    },
  });

  const [id, setId] = useState<number>();
  const [search, setSearch] = useState<string>("");
  const [selectedRow, setSelectedRow] = useState(null);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [bankInitials, setBankInitial] = useState<string>("");
  const [nextDivident, setNextDivident] = useState<boolean>(false);
  const [prevDivident, setPrevDivident] = useState<boolean>(false);
  const [resetCheckBox, setResetCheckBox] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState<DividendSettlementData[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);

  const [stockSymbol, setStockSymbol] = useState<string>(
    selectedRow?.stock_symbol || ""
  );
  const [totalPercentage, setTotalPercentage] = useState<string>(
    selectedRow?.total_percentage || ""
  );
  const [cashPercentage, setCashPercentage] = useState<string>(
    selectedRow?.cash_percentage || ""
  );
  const [taxAmount, setTaxAmount] = useState<string>(
    selectedRow?.tax_amount || ""
  );
  const [cashAmount, setCashAmount] = useState<string>(
    selectedRow?.cash_amount || ""
  );
  const [recievableAmount, setRecievableAmount] = useState<number>(
    selectedRow?.recievalbe_amount || 0
  );
  const [bonusUnits, setBonusUnits] = useState<string>(
    selectedRow?.bonus_units || ""
  );
  const [eligibleUnits, setEligibleUnits] = useState<string>(
    selectedRow?.eligible_share_units || ""
  );

  const [bonusPercentage, setBonusPercentage] = useState<string>(
    selectedRow?.bonus_percentage || ""
  );

  const [searchDividendData, setSearchDividendData] = useState<{
    [key: string]: string;
  }>({
    from_date: "",
    to_date: "",
  });

  const [AllBanks, setAllBanks] = useState([]);
  const [rows, setRows] = useState<RowData[]>([
    {
      sn: 1,
      bank_name: "",
      bank_name_id: null,
      bank_account: 0,
      txn_type: "fund_transfer",
      payment_id: "",
      amount: null,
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

  const [pageSize, setPageSize] = useState<number>(10);

  const { data: dividendData, refetch: dividendRefetch } = useGetDividendList(
    pagination.pageIndex + 1,
    searchDividendData.from_date,
    searchDividendData.to_date,
    search,
    pageSize
  );

  const {
    mutate: patchDividendDetails,
    data: DividendUpdatedData,
    isSuccess: patchDividendDetailSuccess,
  } = usePatchDividendDetails(id);

  const {
    mutate: createDividendSettlementData,
    isSuccess: createDividendSettlementDataSuccess,
    isError: createDividendSettlementDataError,
    isPending: createDividendSettlementDataPending,
  } = usePostDividendSettlementCreate();

  const totalPagesDivident = Math.ceil(dividendData?.count / pageSize);

  useEffect(() => {
    if (dividendData?.next === null) {
      setNextDivident(true);
    } else {
      setNextDivident(false);
    }
    if (dividendData?.previous === null) {
      setPrevDivident(true);
    } else {
      setPrevDivident(false);
    }
  }, [dividendData]);

  useEffect(() => {
    if (search) {
      setDisplayData(dividendData ? [dividendData] : []);
      setDisplayData(dividendData?.results || []);
      setSelectedRow(null);
    } else {
      setDisplayData(dividendData?.results || []);
    }
  }, [dividendData, search]);

  useEffect(() => {
    if (selectedRow) {
      setStockSymbol(selectedRow.stock_symbol);
      setTotalPercentage(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.total_percentage
          : selectedRow.total_percentage
      );
      setCashPercentage(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.cash_percentage
          : selectedRow.cash_percentage
      );
      setTaxAmount(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.tax_amount
          : selectedRow.tax_amount
      );
      setCashAmount(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.cash_amount
          : selectedRow.cash_amount
      );
      setRecievableAmount(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.receivable_amount
          : selectedRow.receivable_amount
      );
      setBonusUnits(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.bonus_units
          : selectedRow.bonus_units
      );
      setEligibleUnits(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.eligible_share_units
          : selectedRow.eligible_share_units
      );
      setBonusPercentage(
        DividendUpdatedData
          ? DividendUpdatedData?.data?.bonus_percentage
          : selectedRow.bonus_percentage
      );
    }
  }, [selectedRow, patchDividendDetailSuccess, DividendUpdatedData]);

  const handleRowSelection = (rows) => {
    setSelectedRow(rows.length > 0 ? rows[0] : null);
    if (rows.length > 0) {
      setId(rows[0].id);
    }
  };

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

  useEffect(() => {
    if (createDividendSettlementDataSuccess) {
      setSuccessMsgs("Dividend  Settlement Entry Request has been submitted.");
      setSnackbarSuccessOpen(true);
      reset();
    } else if (createDividendSettlementDataError) {
      setSnackbarErrorOpen(true);
    }
  }, [
    createDividendSettlementDataSuccess,
    reset,
    createDividendSettlementDataError,
  ]);

  const handleRowChange = (index: number, field: string, value: any) => {
    setRows((prevRows) => {
      const updatedRows = [...prevRows];

      if (field === "bank_name") {
        const selectedBank = AllBanks.find((bank) => bank.id === value?.value);

        updatedRows[index][field] = value ? value.label : "";
        updatedRows[index]["bank_name_id"] = value ? value.value : undefined;

        updatedRows[index]["bank_account"] = undefined;

        setBankInitial(selectedBank?.bank_initials || "");

        const currentAccounts =
          selectedBank?.bank_accounts?.filter((account) => account?.CURRENT) ||
          [];
        setCurrentAccounts(currentAccounts);
      } else if (field === "bank_account") {
        updatedRows[index][field] = value ? value : "";
      } else {
        updatedRows[index][field] = value;
      }
      return updatedRows;
    });
  };

  const handleAddRow = () => {
    const firstRow = {
      sn: rows.length + 1,
      bank_name: "",
      bank_name_id: null,
      bank_account: 0,
      txn_type: "fund_transfer",
      payment_id: "",
      amount: null,
    };
    setRows([...rows, firstRow]);
  };

  const handleDeleteClick = (index: number) => {
    if (rows.length === 1) return;
    const updatedRows = rows.filter((_, i) => i !== index);
    setRows(updatedRows.map((row, idx) => ({ ...row, sn: idx + 1 })));
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    const updatedData = {
      stock_name: stockSymbol,
      cash_amount: Number(cashAmount),
      tax_amount: Number(taxAmount),
      bonus_units: Number(bonusUnits),
      recievable_amount: Number(recievableAmount),
    };

    patchDividendDetails(updatedData, {
      onSuccess: () => {
        setSnackbarSuccessOpen(true);
        setSuccessMsgs("Dividend updated successfully.");
      },
      onError: () => {
        setErrorMsgs("Error updating Dividend.");
        setSnackbarErrorOpen(true);
      },
    });
  };

  const handleDividendSettlementDetails = async (
    data: DividendSettlementData
  ) => {
    if (!selectedRow) {
      setSnackbarErrorOpen(true);
      setErrorMsgs("You must select at least one row.");
      return;
    }

    const formData = getValues();
    const chequeDetails = rows.map((row) => ({
      ...row,
      sn: row.sn,
      bank_name: row.bank_name_id || 0,
      bank_account: Number(row.bank_account),
      txn_type: row.txn_type.toString(),
      payment_id: row.payment_id,
      amount: Number(row.amount),
    }));

    const payloadWithoutCash = {
      settlement_date: dayjs(formData.transaction_date).format("YYYY-MM-DD"),
      remarks: data.narration,
      stock_name: selectedRow.id,
    };

    const payloadWithCash = {
      // ...chequeDetails,
      ...payloadWithoutCash,
      bank_name: chequeDetails[0]?.bank_name || 0,
      bank_account: chequeDetails[0]?.bank_account || 0,
      txn_type: chequeDetails[0]?.txn_type || "",
      payment_id: chequeDetails[0]?.payment_id || "",
      amount: chequeDetails[0]?.amount || 0,
    };

    const payload =
      selectedRow && selectedRow?.cash_amount !== 0
        ? payloadWithCash
        : payloadWithoutCash;

    try {
      await createDividendSettlementData(payload, {
        onSuccess: () => {
          setSnackbarSuccessOpen(true);
          setSuccessMsgs(
            "Dividend Settlement Entry Request has been submitted."
          );
          setSelectedRow(null);
          setResetCheckBox(true);
        },
        onError: (error) => {
          if (axios.isAxiosError(error) && error.response) {
            const errorData = error.response.data;
            setErrorMsgs(
              errorData.details
                ? errorData.details
                : errorData.bank_name
                ? "Bank Name is Required."
                : errorData.bank_account
                ? "Bank Account is Required."
                : errorData.txn_type
                ? "Payment Method is Required."
                : errorData.amount
                ? "Amount:" + errorData.amount[0]
                : errorData.payment_id
                ? "Cheque / Payment Id is Required."
                : errorData.settlement_date
                ? "Settlement Date:" + errorData.settlement_date[0]
                : "Error Occured while submitting Dividend Settlement Entry"
            );
          } else {
            setErrorMsgs(
              "Error Occured while submitting Dividend Settlement Entry."
            );
          }
          setSnackbarErrorOpen(true);
        },
      });
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  const handleLoadDividend = (data) => {
    setSearch(data.search || "");
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      setSearchDividendData({
        from_date: formattedFromDate,
        to_date: formattedToDate,
      });
      setSelectedRow(null);
      setResetCheckBox(true);
    }
  };

  const handleReset = () => {
    setSearch("");
    setSearchDividendData({
      from_date: "",
      to_date: "",
    });
    dividendRefetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearch(value);
      setValue("schemaN", value);
      setPagination({ pageIndex: 0, pageSize: 10 });
      setResetCheckBox(true);
      setSelectedRow(null);
    }, 500),
    [setValue]
  );

  return (
    <>
      <Box>
        <Typography
          sx={{
            fontSize: "16px",
            mb: 2,
            fontWeight: 600,
            lineHeight: "19px",
            color: "#212121",
            textAlign: "center",
            width: "max-content",
            borderBottom: `1px solid ${theme.palette.secondary.main}`,
          }}
        >
          Search Filters
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
          }}
        >
          <Box
            sx={{
              width: "75%",
              display: "flex",
              alignItems: "end",
              gap: 2,
            }}
          >
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetId(e.target.value)}
            />
            <Box sx={{ mt: -2 }}>
              <DateField
                control={control}
                dateLabel1="Date (From)"
                dateLabel2="Date (To)"
              />
            </Box>
            <RoundedButton
              title1="Load"
              onClick1={handleSubmit(handleLoadDividend)}
            />
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/dividend/list/?from_date=${
              searchDividendData.from_date
            }&page=${pagination.pageIndex + 1}&to_date=${
              searchDividendData.to_date
            }&search=${search}&per_page=${pageSize}`}
            filename="Dividend Posting List.csv"
          />
        </Box>
      </Box>

      <Box className="Settlements" sx={{ mt: 2 }}>
        <Box sx={{}}>
          {dividendData?.results?.length === 0 ? (
            <Box
              sx={{
              }}
            >
              <ReceiptTable
                columns={DividentSettlementTableColumns}
                data={[]}
              />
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
                </Typography>{" "}
              </Box>
            </Box>
          ) : (
            <Box>
              <PostingTable
                columns={DividentSettlementTableColumns}
                data={displayData ?? []}
                setPagination={setPagination}
                pagination={pagination}
                next={nextDivident}
                prev={prevDivident}
                pageCount={totalPagesDivident}
                setSelectedRows={handleRowSelection}
                setPageSize={setPageSize}
                resetSelectionTrigger={resetCheckBox}
              />
            </Box>
          )}
        </Box>

        {selectedRow && (
          <Box>
            <Box
              sx={{
                mt: 2,
              }}
            >
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    border: "2px solid lightgray",
                    borderRadius: 2,
                    pt: 1,
                    px: 2,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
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
                      Stock Name :- {selectedRow.stock_name}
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
                      {/* This is commented as the Edit functionality is not requried right now */}
                      {/* {isEditing ? "Cancel Edit" : "Edit Details"} */}
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 0 }} />

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3 , 1fr)",
                      gap: 2,
                      my: 2,
                      justifyContent: "space-between",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 5,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Stock Symbol
                      </Typography>

                      <Typography sx={{ fontWeight: 500, fontSize: "0.95rem" }}>
                        {stockSymbol}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 1,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Eligible Shares (Units)
                      </Typography>
                      <Typography sx={{ fontWeight: 500, fontSize: "0.95rem" }}>
                        {Number(eligibleUnits).toLocaleString("en-US")}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 1,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Cash (%)
                      </Typography>

                      <Typography sx={{ fontWeight: 500, fontSize: "0.95rem" }}>
                        {Number(cashPercentage)}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 1,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Cash Amount (NPR)
                      </Typography>
                      {isEditing ? (
                        <TextField
                          size="small"
                          sx={{ width: "50%" }}
                          value={Number(cashAmount)}
                          onChange={(e) => setCashAmount(e.target.value)}
                        />
                      ) : (
                        <Typography
                          sx={{ fontWeight: 500, fontSize: "0.95rem" }}
                        >
                          {Number(cashAmount).toLocaleString("en-US", {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 4,
                          })}
                        </Typography>
                      )}
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 1,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Tax Amount (NPR)
                      </Typography>
                      {isEditing ? (
                        <TextField
                          size="small"
                          sx={{ width: "50%" }}
                          value={Number(taxAmount)}
                          onChange={(e) => setTaxAmount(e.target.value)}
                        />
                      ) : (
                        <Typography
                          sx={{ fontWeight: 500, fontSize: "0.95rem" }}
                        >
                          {Number(taxAmount).toFixed(2)}
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 1,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Bonus (%)
                      </Typography>

                      <Typography sx={{ fontWeight: 500, fontSize: "0.95rem" }}>
                        {Number(bonusPercentage).toFixed(2)}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 1,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Bonus Units
                      </Typography>
                      {isEditing ? (
                        <TextField
                          size="small"
                          sx={{ width: "50%" }}
                          value={bonusUnits}
                          onChange={(e) => setBonusUnits(e.target.value)}
                        />
                      ) : (
                        <Typography
                          sx={{ fontWeight: 500, fontSize: "0.95rem" }}
                        >
                          {bonusUnits}
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 1,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Recievable Amount (NPR)
                      </Typography>
                      {isEditing ? (
                        <TextField
                          size="small"
                          sx={{ width: "50%" }}
                          value={recievableAmount}
                          onChange={(e) =>
                            setRecievableAmount(Number(e.target.value))
                          }
                        />
                      ) : (
                        <Typography
                          sx={{ fontWeight: 500, fontSize: "0.95rem" }}
                        >
                          {Number(recievableAmount).toLocaleString("en-US", {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 4,
                          })}
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom: "1px solid #d5d5d5",
                        gap: 5,
                        px: 1,
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme.palette.grey[500],
                          fontWeight: 500,
                          fontSize: "0.9rem",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        Total (%)
                      </Typography>

                      <Typography sx={{ fontWeight: 500, fontSize: "0.95rem" }}>
                        {Number(totalPercentage)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
              {isEditing && (
                <Box
                  sx={{
                    mt: 1,
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <RoundedButton title1="Save" onClick1={handleSave} />
                </Box>
              )}
            </Box>

            <Box component="form">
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
              <Box sx={{ margin: 0, padding: 0, width: "200px" }}>
                <TransactionDateField
                  control={control}
                  dateLabel1="Settlement Date"
                />
              </Box>
              {selectedRow && selectedRow?.cash_amount !== 0 && (
                <>
                  <Box sx={{ width: "50px", mt: 3 }}>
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
                      Settlement Details
                    </Typography>
                  </Box>
                  <Table
                    sx={{
                      maxWidth: "1500px",
                      mt: 2,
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
                        <DefTableCell sx={{ p: 1 }}></DefTableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rows.map((row, rowIndex) => (
                        <TableRow key={rowIndex}>
                          {Object.keys(row)
                            .filter((field) => field !== "bank_name_id")
                            .map((field, cellIndex) => (
                              <DefTableCell
                                key={cellIndex}
                                sx={{
                                  border: "1px solid #ccc",
                                  textAlign:
                                    field === "sn" ? "center" : undefined,
                                }}
                              >
                                {field === "sn" ? (
                                  row.sn
                                ) : field === "bank_name" ? (
                                  <Autocomplete
                                    size="medium"
                                    value={
                                      BankOptions.find(
                                        (option) => option.label === row[field]
                                      ) || null
                                    }
                                    onChange={(event, newValue) =>
                                      handleRowChange(rowIndex, field, newValue)
                                    }
                                    options={BankOptions}
                                    getOptionLabel={(option) => option.label}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        variant="outlined"
                                      />
                                    )}
                                  />
                                ) : field === "bank_account" ? (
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
                                                  account?.CURRENT
                                                    ?.account_id ===
                                                  row["bank_account"]
                                              )?.CURRENT?.account_number || ""
                                            }`,
                                          }
                                        : null
                                    }
                                    onChange={(event, newValue) =>
                                      handleRowChange(
                                        rowIndex,
                                        "bank_account",
                                        newValue ? newValue.id : null
                                      )
                                    }
                                    options={CurrentAccounts.map((account) => ({
                                      id: account?.CURRENT?.account_id,
                                      label: `(${bankInitials}) ${account?.CURRENT?.account_number}`,
                                    }))}
                                    getOptionLabel={(option) => option.label}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        variant="outlined"
                                      />
                                    )}
                                  />
                                ) : field === "txn_type" ? (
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
                                    <MenuItem value="fund_transfer">
                                      Fund Transfer
                                    </MenuItem>
                                  </Select>
                                ) : field === "amount" ? (
                                  <TextField
                                    fullWidth
                                    size="medium"
                                    value={(row[field] = recievableAmount)}
                                    onChange={(e) =>
                                      handleRowChange(
                                        rowIndex,
                                        field,
                                        e.target.value
                                      )
                                    }
                                    inputProps={{
                                      style: {
                                        textAlign:
                                          field === "amount" ? "end" : "start",
                                      },
                                    }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    size="medium"
                                    value={row[field] === 0 ? "" : row[field]}
                                    onChange={(e) =>
                                      handleRowChange(
                                        rowIndex,
                                        field,
                                        e.target.value
                                      )
                                    }
                                    inputProps={{
                                      readOnly: field === "sn",
                                      style: {
                                        textAlign:
                                          field === "bank_account" ||
                                          field === "amount" ||
                                          field === "cheque_number"
                                            ? "end"
                                            : "start",
                                      },
                                    }}
                                  />
                                )}
                              </DefTableCell>
                            ))}
                          <DefTableCell sx={{ textAlign: "center" }}>
                            <IconButton
                              onClick={() => handleDeleteClick(rowIndex)}
                            >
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
                            onClick={handleAddRow}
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
                        {[...Array(columns.length)].map((_, index) => (
                          <DefTableCell
                            key={index}
                            sx={{ border: "1px solid #ccc" }}
                          ></DefTableCell>
                        ))}
                      </TableRow>
                    </TableBody>
                  </Table>
                </>
              )}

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
            </Box>

            <Box sx={{ mt: 3 }}>
              <RoundedButton
                title1="Submit Settlement"
                onClick1={handleSubmit(handleDividendSettlementDetails)}
                loading={createDividendSettlementDataPending}
              />
            </Box>
          </Box>
        )}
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
    </>
  );
};

export default DividendSettlement;

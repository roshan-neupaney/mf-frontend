import React, { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { useForm, Controller } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  IconButton,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { Empty } from "antd";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

import debounce from "utils/Debounce";
import { isEmptyValue } from "utils/EmptyValue";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import {
  useGetAllPendingDividendSettlement,
  usePostApproveDividendSettlement,
  usePostRejectDividendSettlement,
} from "services/Dividend/DividendService";
import { DividendsSettlementTableHeaders } from "constants/Dividends/DividendsSettlementTable";

interface FormData {
  remarks: string;
  id: string;
  startDate: object;
  endDate: object;
}

interface DividendSettlementPosting extends DividendsSettlementTableHeaders {
  subRows?: DividendsSettlementTableHeaders[];
}

const DividendSettlementPosting = () => {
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
  const [searchValue, setSearchValue] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [displayData, setDisplayData] = useState<DividendSettlementPosting[]>(
    []
  );
  const [selectedTransactions, setSelectedTransactions] = useState<
    DividendSettlementPosting[]
  >([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: pendingDividendSettlementList, refetch } =
    useGetAllPendingDividendSettlement(
      searchData.from_date,
      searchData.to_date,
      searchValue,
      pagination.pageIndex + 1,
      pageSize
    );

  const {
    mutate: ApprovePendingDividendSettlement,
    isPending: PendingSettlementPosting,
  } = usePostApproveDividendSettlement();
  const { mutate: RejectPendingDividendSettlement } =
    usePostRejectDividendSettlement();

  const totalPageCount = Math.ceil(
    pendingDividendSettlementList?.count / pageSize
  );

  useEffect(() => {
    if (pendingDividendSettlementList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (pendingDividendSettlementList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [pendingDividendSettlementList]);

  useEffect(() => {
    if (searchValue) {
      setDisplayData(
        pendingDividendSettlementList ? [pendingDividendSettlementList] : []
      );
      setDisplayData(pendingDividendSettlementList?.results || []);
    } else {
      setDisplayData(pendingDividendSettlementList?.results || []);
    }
  }, [pendingDividendSettlementList, searchValue]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      settlement_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    ApprovePendingDividendSettlement(payload, {
      onSuccess: () => {
        setSuccessMessage("Dividend Posting Done Successfully");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Dividend Settlement entry."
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
      settlement_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectPendingDividendSettlement(payload, {
      onSuccess: () => {
        setSuccessMessage("Dividend Rejected Successfully");

        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Posting transactions.");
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
      setErrorbarOpen(true);
      setErrorMessage("Please Enter Remarks");
      return;
    }

    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      settlement_ids: selectedIds,
      remarks: data.remarks,
    };

    ApprovePendingDividendSettlement(payload, {
      onSuccess: () => {
        setSuccessMessage("Dividend Posting Done Successfully");

        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Dividend Settlement entry."
          );
        }
      },
    });
  };

  const handleLoad = (data) => {
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);
      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      if (formattedFromDate && formattedToDate) {
        setSearchData({
          from_date: formattedFromDate,
          to_date: formattedToDate,
        });
        setSelectedTransactions([]);
        setPagination({ pageIndex: 0, pageSize: 10 });
      }
    }
  };

  const debouncedSetValue = useCallback(
    debounce((value) => {
      setSearchValue(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
      setSelectedTransactions([]);
    }, 500),
    [setValue]
  );

  const handleRemarkChange = (rowId: string, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };

  const handleRowSelect = (row) => {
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
    setSearchValue("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    reset();
    refetch();
  };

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
        accessorKey: "settlement_date",
        header: "Settlement Date",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px" }}>
              {row.original.settlement_date
                ? row.original.settlement_date.split("T")[0]
                : "-"}
            </Typography>
          );
        },
      },
      {
        accessorKey: "stock_symbol",
        header: "Stock Symbol",
      },
      {
        accessorKey: "bank_name",
        header: "Bank Name",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px" }}>
              {row.original.bank_name ?? "-"}
            </Typography>
          );
        },
      },

      {
        accessorKey: "bank_account",
        header: "Bank Account",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px" }}>
              {row.original.bank_account ?? "-"}
            </Typography>
          );
        },
      },
      {
        accessorKey: "txn_type",
        header: "Transaction Type",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px" }}>
              {row.original.txn_type
                ? row.original.txn_type.replace(
                    /(^|_)([a-z])/g,
                    (_, separator, letter) =>
                      (separator === "_" ? " " : "") + letter.toUpperCase()
                  )
                : "-"}
            </Typography>
          );
        },
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px" }}>
              {Number(row.original.amount).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },
      {
        accessorKey: "book_closure_date",
        header: "Book Closure Date",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px" }}>
              {row.original.book_closure_date
                ? row.original.book_closure_date
                : "-"}
            </Typography>
          );
        },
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
          List of Pending Dividend Settlement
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
              onChange={(e) => debouncedSetValue(e.target.value)}
            />
            <Box sx={{ mt: -2 }}>
              <DateField
                control={control}
                dateLabel1="Date (From)"
                dateLabel2="Date (To)"
              />
            </Box>
            <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/dividend/list-pending-dividend-settlement/?search=${searchValue}&from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&page=${
              pagination.pageIndex + 1
            }&per_page=${pageSize}`}
            filename="Dividend Settlement Posting List.csv"
          />
        </Box>

        <Box>
          {pendingDividendSettlementList?.results?.length > 0 ? (
            <TableComponent
              next={next}
              prev={prev}
              columns={columns}
              pagination={pagination}
              pageCount={totalPageCount}
              setPagination={setPagination}
              setSelectedRows={handleRowSelect}
              renderExpandedRow={renderExpandedRow}
              data={pendingDividendSettlementList?.results}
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
          <Box>
            <Box sx={{ width: "50px", my: 1 }}>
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
            <Box sx={{ mt: 0, mb: 1 }}>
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
                loading={PendingSettlementPosting}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default DividendSettlementPosting;

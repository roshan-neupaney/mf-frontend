import React, { useState, useCallback, useMemo, useEffect } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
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
import DateFormatter from "utils/DateFormatter";
import { isEmptyValue } from "utils/EmptyValue";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DateField from "components/DateFilter/DateField";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import {
  useGetDividendPostingList,
  usePostDividendPostingList,
  usePostPendingDividendReject,
} from "services/Dividend/DividendService";
import { DividendsSettlementTableHeaders } from "constants/Dividends/DividendsSettlementTable";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface DvidendsPosting extends DividendsSettlementTableHeaders {
  subRows?: DividendsSettlementTableHeaders[];
}

const DividendPosting = () => {
  const theme = useTheme();

  const { control, handleSubmit, reset, setValue } = useForm<FormData>({
    defaultValues: {
      remarks: "",
      id: "",
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [search, setSearch] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState<DvidendsPosting[]>([]);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState<
    DvidendsPosting[]
  >([]);
  const [searchDividendData, setSearchDividendData] = useState({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: pendingDividendList, refetch } = useGetDividendPostingList(
    pagination.pageIndex + 1,
    searchDividendData.from_date,
    searchDividendData.to_date,
    search,
    pageSize
  );

  const { mutate: PendingDividendPosting, isPending: LoadingDividendPosting } =
    usePostDividendPostingList();
  const { mutate: PendingDividendPostingReject } =
    usePostPendingDividendReject();

  const totalPagesSettlement = Math.ceil(pendingDividendList?.count / pageSize);

  useEffect(() => {
    if (pendingDividendList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (pendingDividendList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [pendingDividendList]);

  useEffect(() => {
    if (search) {
      setDisplayData(pendingDividendList ? [pendingDividendList] : []);
      setDisplayData(pendingDividendList?.results || []);
    } else {
      setDisplayData(pendingDividendList?.results || []);
    }
  }, [pendingDividendList, search]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      dividend_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    PendingDividendPosting(payload, {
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
              : "Error occurred while Posting Dividend entry."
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
      dividend_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    PendingDividendPostingReject(payload, {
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
      dividend_ids: selectedIds,
      remarks: data.remarks,
    };

    PendingDividendPosting(payload, {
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
              : "Error occurred while Posting Dividend entry."
          );
        }
      },
    });
  };

  const handleLoad = (data) => {
    setSearch(data.id || "");
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      setSearchDividendData({
        from_date: formattedFromDate,
        to_date: formattedToDate,
      });
      setPagination({ pageIndex: 0, pageSize: 10 });
      setSelectedTransactions([]);
    }
  };

  const handleRemarkChange = (rowId: string, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };

  const handleRowSelect = (row: DvidendsPosting) => {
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
    setSearch("");
    setSearchDividendData({
      from_date: "",
      to_date: "",
    });
    reset();
    refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearch(value);
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
      setSelectedTransactions([]);
    }, 500),
    [setValue]
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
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
        accessorKey: "transaction_date",
        header: "Transaction Date",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {row.original.transaction_date.split("T")[0] ?? "-"}
          </Typography>
        ),
      },
      {
        accessorKey: "stock_symbol",
        header: "Stock Symbol",
      },
      {
        accessorKey: "eligible_share_units",
        header: "Eligible Shares",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {parseFloat(row.original.eligible_share_units).toLocaleString(
              undefined,
              { minimumFractionDigits: 2, maximumFractionDigits: 2 }
            )}
          </Typography>
        ),
      },
      {
        accessorKey: "total_percentage",
        header: "Total Bonus (%)",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {parseFloat(row.original.total_percentage).toLocaleString(
              undefined,
              { minimumFractionDigits: 0, maximumFractionDigits: 5 }
            )}
          </Typography>
        ),
      },
      {
        accessorKey: "bonus_percentage",
        header: "Bonus (%)",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {parseFloat(row.original.bonus_percentage).toLocaleString(
              undefined,
              { minimumFractionDigits: 0, maximumFractionDigits: 5 }
            )}
          </Typography>
        ),
      },
      {
        accessorKey: "cash_percentage",
        header: "Cash (%)",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "15px", fontWeight: "400px" }}>
            {parseFloat(row.original.cash_percentage).toLocaleString(
              undefined,
              { minimumFractionDigits: 0, maximumFractionDigits: 5 }
            )}
          </Typography>
        ),
      },
      {
        accessorKey: "bonus_units",
        header: "Bonus Units",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {parseFloat(row.original.bonus_units).toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 5,
            })}
          </Typography>
        ),
      },
      {
        accessorKey: "receivable_amount",
        header: "Cash Amount",
        cell: ({ row }) => (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: "75%",
            }}
          >
            {parseFloat(row.original.receivable_amount).toLocaleString(
              undefined,
              {
                minimumFractionDigits: 0,
                maximumFractionDigits: 5,
              }
            )}
          </Typography>
        ),
      },
      {
        accessorKey: "book_closure_date",
        header: "Book Closure Date",
        cell: ({ row }) => formatDate(row.original.book_closure_date),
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
        sx={{ display: "flex", flexDirection: "column", gap: 1, paddingTop: 2 }}
      >
        <Box>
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
            List of Dividend Transactions
          </Typography>
        </Box>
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
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
            />
            <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/dividend/list-pending/?from_date=${
              searchDividendData.from_date
            }&page=${pagination.pageIndex + 1}&to_date=${
              searchDividendData.to_date
            }&search=${search}&per_page=${pageSize}`}
            filename="Dividend Posting List.csv"
          />
        </Box>

        <Box>
          {displayData?.length > 0 ? (
            <TableComponent
              next={next}
              prev={prev}
              columns={columns}
              data={displayData}
              pagination={pagination}
              setPagination={setPagination}
              pageCount={totalPagesSettlement}
              setSelectedRows={handleRowSelect}
              renderExpandedRow={renderExpandedRow}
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
        {selectedTransactions.length > 0 && displayData?.length > 0 && (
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
                loading={LoadingDividendPosting}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default DividendPosting;

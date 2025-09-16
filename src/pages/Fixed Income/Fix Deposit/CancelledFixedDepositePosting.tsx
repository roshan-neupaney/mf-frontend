import React, { useState, useCallback, useMemo, useEffect } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  IconButton,
  SelectChangeEvent,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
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
import DropdownWithIcon from "components/Button/DropDown";
import ExportButton from "components/Button/ExportButton";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";

import {
  useGetPendingCancelledFDList,
  usePostApproveFDCancellationPosting,
  usePostRejectFDCancellationPosting,
} from "services/Fixed Deposit/FixedDepositService";
import { CancelFDTableList } from "constants/FixedDepositTable/FixedDepositeCancelTableHeaders";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface FixedDepositPosting extends CancelFDTableList {
  subRows?: CancelFDTableList[];
}

const filterOptions = [
  { value: "all", label: "All" },
  { value: "Settled", label: "Settled" },
  { value: "Cancelled", label: "Cancelled" },
];

const CancelledSettledFDPosting = () => {
  const theme = useTheme();

  const { control, handleSubmit, setValue, reset } = useForm<FormData>({
    defaultValues: {
      remarks: "",
      id: "",
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [id, setId] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [filterType, setFilterType] = useState<string>("all");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [displayData, setDisplayData] = useState<FixedDepositPosting[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<
    FixedDepositPosting[]
  >([]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: pendingFixedDepositData } = useGetPendingCancelledFDList(
    pagination.pageIndex + 1,
    searchData.from_date,
    searchData.to_date,
    id,
    pageSize,
    filterType === "all" ? "" : filterType
  );

  const {
    mutate: ApprovePendingCancelledFD,
    isPending: PendingFixedDepositPosting,
  } = usePostApproveFDCancellationPosting();
  const { mutate: RejectPendingCancelledFD } =
    usePostRejectFDCancellationPosting();

  const totalPageCount = Math.ceil(
    pendingFixedDepositData?.responseData?.count / pageSize
  );

  useEffect(() => {
    setDisplayData(pendingFixedDepositData?.responseData?.results ?? []);
    if (pendingFixedDepositData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (pendingFixedDepositData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [pendingFixedDepositData]);

  const handleChangeFilterType = (e: SelectChangeEvent<typeof filterType>) => {
    setFilterType(e.target.value);
  };

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const payload = {
      pending_fd_ids: [Number(row.original.id)],
      remarks: remarkValue,
    };

    ApprovePendingCancelledFD(payload, {
      onSuccess: () => {
        setSuccessMessage("Fixed Deposit Posting Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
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
      pending_fd_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectPendingCancelledFD(payload, {
      onSuccess: () => {
        setSuccessMessage("Fixed Deposit Posting Rejected Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Rejecting transactions.");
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
      setErrorMessage("Please enter remarks");
      setErrorbarOpen(true);
      return;
    }

    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      pending_fd_ids: selectedIds,
      remarks: data.remarks,
    };

    ApprovePendingCancelledFD(payload, {
      onSuccess: () => {
        setSuccessMessage("Fixed Deposit Posting Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting transactions."
          );
        }
      },
    });
  };

  const handleRowSelect = (row: FixedDepositPosting) => {
    setSelectedTransactions((prev) => {
      const isSelected = prev.some((r) => r.id === row.id);
      if (isSelected) {
        return prev.filter((r) => r.id !== row.id);
      } else {
        return [...prev, row];
      }
    });
  };

  const handleLoad = (data) => {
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
      }
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
      setSelectedTransactions([]);
    }
  };

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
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
        sx={{ ml: 3 }}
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
    setId("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
    setFilterType("all");
    reset();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
      setSelectedTransactions([]);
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
        accessorKey: "account_number",
        header: "FD Name",
      },

      {
        accessorKey: "bank",
        header: "Bank Name",
      },
      {
        accessorKey: "account_number",
        header: "Account Number",
      },
      {
        header: "Deposit Date",
        accessorKey: "deposit_date",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "left",
                width: "max-content",
              }}
            >
              {data?.row?.original?.deposit_date?.split("T")[0] ?? "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Maturity Date",
        accessorKey: "maturity_date",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "left",
                width: "max-content",
              }}
            >
              {data?.row?.original?.maturity_date ?? "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Interest Rate (%)",
        accessorKey: "interest_rate",
        cell: (data) => {
          return (
            <Typography
              sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
            >
              {data?.row?.original?.interest_rate ?? "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Transfer Charges",
        accessorKey: "transfer_charges",
        cell: (data) => {
          return (
            <Typography
              sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
            >
              {data?.row?.original?.transfer_charges ?? "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Deposit Amount",
        accessorKey: "deposit_amount",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "right",
                width: "90px",
              }}
            >
              {Number(data?.row?.original?.deposit_amount).toLocaleString() ??
                "N/A"}
            </Typography>
          );
        },
      },

      {
        header: "Accrued Interest",
        accessorKey: "interest_amount",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "right",
                width: { lg: "45px", xl: "92px" },
              }}
            >
              {data?.row?.original?.accured_intrest?.toLocaleString(undefined, {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }) ?? "N/A"}
            </Typography>
          );
        },
      },

      {
        header: "Cancellation Charge (%)",
        accessorKey: "cancellation_charge",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "right",
                width: { lg: "55px", xl: "130px" },
              }}
            >
              {data?.row?.original?.cancellation_charge
                ? Number(data?.row?.original?.cancellation_charge)
                : "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Transaction Date",
        accessorKey: "transaction_date",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "left",
                width: "max-content",
              }}
            >
              {data?.row?.original?.transaction_date?.split("T")[0] ?? "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Status",
        accessorKey: "status",
      },
      {
        header: "Entry By",
        accessorKey: "entered_by",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "left",
                textTransform: "capitalize",
              }}
            >
              {data?.row?.original?.entered_by || "-"}
            </Typography>
          );
        },
      },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <>
      <Box>
        <Box sx={{ mt: 3 }}>
          <HeaderDesc title="Cancelled/Settlement Posting" />
        </Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "end",
              width: "75%",
              gap: 2,
            }}
          >
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetId(e.target.value)}
            />
            <Box
              component="form"
              onSubmit={handleSubmit(handleLoad)}
              sx={{ display: "flex", gap: 1, alignItems: "end" }}
            >
              <DateField
                control={control}
                dateLabel1="Date (From)"
                dateLabel2="Date (To)"
                maxDateValue={dayjs()}
              />
              <RoundedButton
                title1="Load"
                onClick1={handleSubmit(handleLoad)}
              />
            </Box>
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/fix-deposit/list-approve-pending-cancel-fd/?search=${id}&from_date=${
              searchData.from_date
            }&page=${pagination.pageIndex + 1}&to_date=${
              searchData.to_date
            }&per_page=${pageSize}&status=${
              filterType === "all" ? "" : filterType
            }`}
            filename="Cancellation/Settlement Posting List.csv"
          />
        </Box>

        <Box>
          <DropdownWithIcon
            options={filterOptions}
            value={filterType}
            onChange={handleChangeFilterType}
          />
        </Box>

        <Box>
          {displayData?.length > 0 ? (
            <TableComponent
              data={displayData}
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
          <Box>
            <Box sx={{ mt: 3 }}>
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
            <Box sx={{ mt: 1 }}>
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
                loading={PendingFixedDepositPosting}
              />
            </Box>
          </Box>
        )}
      </Box>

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
    </>
  );
};

export default CancelledSettledFDPosting;

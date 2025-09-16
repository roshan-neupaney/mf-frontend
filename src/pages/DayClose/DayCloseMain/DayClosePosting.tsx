import React, { useState, useCallback, useMemo, useEffect } from "react";
import dayjs from "dayjs";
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
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import DateField from "components/DateFilter/DateField";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import {
  useGetPendingDayCloseData,
  usePostApprovePendingDayClose,
  usePostrejectPendingDayClose,
} from "services/DayClose/DayCloseServices";
import { DayCloseData } from "constants/DayCloseTable/DayCloseEntryTableHeaders";

interface FormData {
  id: string;
  remarks: string;
  endDate: object;
  startDate: object;
  status: "approved" | "rejected";
}

interface PendingDayCloseData extends DayCloseData {
  subRows?: DayCloseData[];
}

const DayClosePosting = () => {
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
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [displayData, setDisplayData] = useState<PendingDayCloseData[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<
    DayCloseData[]
  >([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [pageSize, setPageSize] = useState<number>(10);

  const { data: DayCloseListData, isSuccess: DayCloseListDataSuccess } =
    useGetPendingDayCloseData(
      searchData.from_date,
      searchData.to_date,
      pagination.pageIndex + 1,
      id,
      pageSize
    );

  const { mutate: RejectDayClose } = usePostrejectPendingDayClose();
  const { mutate: approveDayClose, isPending: approveDayclosePending } =
    usePostApprovePendingDayClose();

  const totalPages = Math.ceil(DayCloseListData?.meta?.count / pageSize);

  useEffect(() => {
    const responseData = DayCloseListData?.meta;
    setNext(responseData?.next === null);
    setPrev(responseData?.previous === null);
  }, [DayCloseListData]);

  useEffect(() => {
    if (DayCloseListDataSuccess) {
      const results = DayCloseListData?.responseData ?? [];
      setDisplayData(results);
    }
  }, [DayCloseListDataSuccess, DayCloseListData]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const payload = {
      pending_day_close_id: row.original.id,
      remarks: remarkValue,
    };

    approveDayClose(payload, {
      onSuccess: () => {
        setSuccessMessage("Day Close Entry Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        setErrorbarOpen(true);
        if (error?.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Day Close Entry."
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
    const payload = {
      pending_day_close_id: row.original.id,
      remarks: remarkValue,
    };

    RejectDayClose(payload, {
      onSuccess: () => {
        setSuccessMessage("Day Close Entry Rejected Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Rejecting Day Close Entry.");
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

    const payload = {
      pending_day_close_id: selectedTransactions[0].id,
      remarks: data.remarks,
    };
    approveDayClose(payload, {
      onSuccess: () => {
        setSuccessMessage("Day Close Entry Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        setErrorbarOpen(true);
        if (error?.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Day Close Entry."
          );
        }
      },
    });
  };
  const handleLoad = (data) => {
    setId(data.id || "");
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
        setSelectedTransactions([]);
      }
    }
  };

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };
  const handleRowSelect = (row: DayCloseData) => {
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
    setPagination({ pageIndex: 0, pageSize: 10 });
    setSelectedTransactions([]);
    reset();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
      setSelectedTransactions([]);
    }, 500),
    [setValue]
  );

  const DayClosePostingHeader = useMemo(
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
        header: "Day Close For",
        accessorKey: "closing_day",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                width: "max-content",
              }}
            >
              {row?.original?.closing_day.split("T")[0]}
            </Typography>
          );
        },
      },
      {
        header: "Day Close Date",
        accessorKey: "created_at",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                width: "max-content",
              }}
            >
              {row?.original?.created_at.split("T")[0]}
            </Typography>
          );
        },
      },
      {
        header: "TimeStamp",
        accessorKey: "created_at",
        cell: ({ row }) => {
          const transactionDate = new Date(row?.original?.created_at);
          const nepaliTime = transactionDate.toLocaleTimeString("en-US");
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                width: "max-content",
              }}
            >
              {nepaliTime}
            </Typography>
          );
        },
      },
      {
        header: "Subscribed Units",
        accessorKey: "units_total",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "95px",
              }}
            >
              {row?.original?.units_total.toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "Total Assets",
        accessorKey: "asset_total",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "85px",
              }}
            >
              {row?.original?.asset_total.toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "Total Liabilities",
        accessorKey: "liability_total",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "90px",
              }}
            >
              {row?.original?.liability_total.toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "Net Assets Value",
        accessorKey: "net_asset_value",
        cell: ({ row }) => {
          return (
            <Typography
              // align="right"
              sx={{
                textAlign: "right",
                fontSize: "14px",
                fontWeight: "400px",
                width: "100px",
              }}
            >
              {row?.original?.net_asset_value.toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "NAV",
        accessorKey: "nav_value",
        cell: ({ row }) => {
          return (
            <Typography
              align="right"
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                width: { sm: "80%", md: "60%", lg: "40%" },
              }}
            >
              {Number(row?.original?.nav_value).toLocaleString()}
            </Typography>
          );
        },
      },

      {
        header: "% Change",
        accessorKey: "nav_change_percentage",
        cell: ({ row }) => {
          return (
            <Typography
              align="right"
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                width: "55px",
              }}
            >
              {Number(row?.original?.nav_change_percentage)
                .toFixed(2)
                .toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "Day Close By",
        accessorKey: "day_close_by",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textTransform: "capitalize",
              }}
            >
              {row?.original?.day_close_by}
            </Typography>
          );
        },
      },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <React.Fragment>
      {snackbarOpen && (
        <SuccessBar
          snackbarOpen={snackbarOpen}
          message={successMessage}
          setSnackbarOpen={setSnackbarOpen}
        />
      )}
      {errorbarOpen && (
        <ErrorBar
          snackbarOpen={errorbarOpen}
          message={errorMessage}
          setSnackbarOpen={setErrorbarOpen}
        />
      )}
      <Box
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
            Day Close Summary
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            gap: 1,
          }}
        >
          <Box
            sx={{
              width: "70%",
              display: "flex",
              alignItems: "end",
              gap: 3,
            }}
          >
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetId(e.target.value)}
              // onClick={handleSubmit(handleLoad)}
            />
            <Box
              component="form"
              onSubmit={handleSubmit(handleLoad)}
              sx={{ mt: -2 }}
            >
              <DateField
                control={control}
                dateLabel1="Date (From)"
                dateLabel2="Date (To)"
              />
            </Box>
            <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/accounting/list-pending-day-close?from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&page=${
              pagination.pageIndex + 1
            }&search=${id}&per_page=${pageSize}`}
            filename="Day Close Posting.csv"
          />
        </Box>

        <Box>
          {displayData?.length > 0 ? (
            <TableComponent
              data={displayData}
              columns={DayClosePostingHeader}
              renderExpandedRow={renderExpandedRow}
              setSelectedRows={handleRowSelect}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPages}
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
                  color: theme.palette.primary[700],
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
            <Box sx={{ width: "50px", mb: 0.5, mt: 2 }}>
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
                    placeholder="Enter remarks"
                  />
                )}
              />
            </Box>
            <Box sx={{ mt: 1 }}>
              <RoundedButton
                title1="Approve"
                onClick1={handleSubmit(handlePostTransaction)}
                loading={approveDayclosePending}
              />
            </Box>
          </Box>
        )}
      </Box>
    </React.Fragment>
  );
};

export default DayClosePosting;

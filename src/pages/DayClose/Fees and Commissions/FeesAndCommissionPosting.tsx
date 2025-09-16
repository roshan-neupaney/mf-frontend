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
import { isEmptyValue } from "utils/EmptyValue";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";

import {
  useFessAndCommissionData,
  usePostApprovePendingFessAndCommission,
  usePostARejectPendingFessAndCommission,
} from "services/FeesAndCommissionServices/FeesAndCommissionServices";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
}

interface BankAccount {
  id: number;
  bank_name: string;
  account_number: string;
  account_type: string;
  opening_balance: number;
  account_balance: number;
  subRows?: BankAccount[];
}

const FeesAndCommissionPosting = () => {
  const theme = useTheme();

  const { control, handleSubmit, register, setValue, reset } = useForm<any>({
    defaultValues: {
      remarks: "",
      id: "",
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [id, setId] = useState<string>("");
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [searchNext, setSearchNext] = useState<boolean>(false);
  const [searchPrev, setSearchPrev] = useState<boolean>(false);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState<
    BankAccount[]
  >([]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: FeesAndCommissionData, refetch } = useFessAndCommissionData(
    pagination.pageIndex + 1,
    searchData.from_date,
    searchData.to_date,
    id,
    pageSize
  );
  const {
    mutate: ApprovePendingFeesAndCommission,
    isPending: feeCommissionApprovePending,
  } = usePostApprovePendingFessAndCommission();
  const { mutate: RejectPendingFeesAndCommission } =
    usePostARejectPendingFessAndCommission();

  const totalPageCount = Math.ceil(
    FeesAndCommissionData?.meta?.count / pageSize || 1
  );

  useEffect(() => {
    if (FeesAndCommissionData?.meta?.next === null) {
      setSearchNext(true);
    } else {
      setSearchNext(false);
    }
    if (FeesAndCommissionData?.meta?.previous === null) {
      setSearchPrev(true);
    } else {
      setSearchPrev(false);
    }
  }, [FeesAndCommissionData]);

  useEffect(() => {
    if (FeesAndCommissionData) {
      setDisplayData(FeesAndCommissionData?.responseData || []);
    }
    if (id) {
      setDisplayData(FeesAndCommissionData?.responseData || []);
    }
  }, [id, FeesAndCommissionData]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      fees_and_commission_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    ApprovePendingFeesAndCommission(payload, {
      onSuccess: () => {
        setSuccessMessage(
          "Fees And Commission Creation Approved Successfully."
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
        setRemarks((prev) => {
          const newRemarks = { ...prev };
          delete newRemarks[row.original.id];
          return newRemarks;
        });
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Fees and Commission entry."
          );
        }
      },
    });
  };

  const handleRejectTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      fees_and_commission_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectPendingFeesAndCommission(payload, {
      onSuccess: () => {
        setSuccessMessage(
          "Fees And Commission Creation Rejected Successfully."
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
        setRemarks((prev) => {
          const newRemarks = { ...prev };
          delete newRemarks[row.original.id];
          return newRemarks;
        });
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Fees and Commission."
          );
        }
      },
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
      fees_and_commission_ids: selectedIds,
      remarks: data.remarks,
    };

    ApprovePendingFeesAndCommission(payload, {
      onSuccess: () => {
        setSuccessMessage(
          "Fees And Commission Creation Approved Successfully."
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Fees and Commission."
          );
        }
      },
    });
  };

  const handleLoad = (data) => {
    setId(data.id || "");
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

  const handleRowSelect = (row: BankAccount) => {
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

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
      setSelectedTransactions([]);
    }, 500),
    [setValue]
  );

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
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
        header: "Date Range",
        accessorKey: "date_range",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                width: "max-content",
              }}
            >
              {data.row.original.fee_from.split("T")[0]} -{" "}
              {data.row.original.fee_till.split("T")[0]}
            </Typography>
          );
        },
      },

      {
        header: "Gross NAV",
        accessorKey: "gross_nav",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "80%",
              }}
            >
              {Number(data.row.original.gross_nav).toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "FM Fee",
        accessorKey: "fund_management_fee",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "80%",
              }}
            >
              {Number(data.row.original.fund_management_fee).toLocaleString()}
            </Typography>
          );
        },
      },

      {
        header: "Depository Fee",
        accessorKey: "depository_fee",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "80%",
              }}
            >
              {data.row.original.depository_fee}
            </Typography>
          );
        },
      },

      {
        header: "Supervisor Fee",
        accessorKey: "fund_supervisor_fee",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "80%",
              }}
            >
              {Number(data.row.original.fund_supervisor_fee).toLocaleString() ??
                "-"}
            </Typography>
          );
        },
      },

      {
        header: "Entry By",
        accessorKey: "created_by",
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
              {data?.row?.original?.created_by || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Approved By",
        accessorKey: "updated_by",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "left",
                textTransform: "capitalize",
                width: "max-content",
              }}
            >
              {data?.row?.original?.updated_by || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Total Fee",
        accessorKey: "total_fees",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "80%",
              }}
            >
              {data.row.original.total_fees?.toLocaleString() ?? "-"}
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
            Pending Fees & Commission Entries
          </Typography>
        </Box>
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            mt: 1,
            width: "100%",
            display: "flex",
            gap: 3,
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            onClick={handleSubmit(handleLoad)}
          />
          <Box sx={{ mt: -2 }}>
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
              maxDateValue={dayjs()}
            />
          </Box>
          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        <Box>
          {FeesAndCommissionData?.responseData?.length > 0 ? (
            <TableComponent
              data={FeesAndCommissionData?.responseData}
              columns={columns}
              renderExpandedRow={renderExpandedRow}
              setSelectedRows={handleRowSelect}
              pagination={pagination}
              setPagination={setPagination}
              next={searchNext}
              prev={searchPrev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
            />
          ) : (
            <Box sx={{ textAlign: "center", mt: 8 }}>
              <Empty description="No Data Available" />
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
            <Box sx={{ mb: 1 }}>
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
            <Box>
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
                loading={feeCommissionApprovePending}
                onClick1={handleSubmit(handlePostTransaction)}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default FeesAndCommissionPosting;

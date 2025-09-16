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
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { IPOData } from "constants/Ipo/IpoTable";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";

import {
  useGetPendingIPOFPOAllotmentList,
  usePostPendingIPOFPOAllotment,
  usePostPendingIPOFPOAllotmentReject,
} from "services/ipo/ipoServices";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface IPOAllotementData extends IPOData {
  subRows?: IPOData[];
}

const IPOAllotmentPosting = () => {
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
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [displayData, setDisplayData] = useState<IPOAllotementData[]>([]);

  const [selectedTransactions, setSelectedTransactions] = useState<
    IPOAllotementData[]
  >([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: IpoFpoPendingList } = useGetPendingIPOFPOAllotmentList(
    searchData.from_date,
    searchData?.to_date,
    searchFilter,
    pagination.pageIndex + 1,
    pageSize
  );

  const { mutate: IPOFPOAllotmentApprove, isPending: IPOFPOPostingPending } =
    usePostPendingIPOFPOAllotment();
  const { mutate: IPOFPOAllotmentReject } =
    usePostPendingIPOFPOAllotmentReject();

  const totalPages = Math.ceil(IpoFpoPendingList?.count / pageSize);

  useEffect(() => {
    setDisplayData(IpoFpoPendingList?.results ?? []);
    if (IpoFpoPendingList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (IpoFpoPendingList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [IpoFpoPendingList]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      ipo_rights_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    IPOFPOAllotmentApprove(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `${row.original.share_application_type} of ${row.original.stock_name} Alloted Successfully.`
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.remarks
              ? `Remarks: ${error.response.data.remarks}`
              : "Error occurred while Posting transactions."
          );
          setErrorbarOpen(true);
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
      ipo_rights_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    IPOFPOAllotmentReject(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `${row.original.share_application_type} of ${row.original.stock_name} Rejected Successfully.`
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMessage(error.response.data.details);
          setErrorbarOpen(true);
        } else {
          setErrorbarOpen(true);
          setErrorMessage("Error occurred while Posting transactions.");
        }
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
      ipo_rights_ids: selectedIds,
      remarks: data.remarks,
    };
    IPOFPOAllotmentApprove(payload, {
      onSuccess: () => {
        setSuccessMessage("Allotment Approved Successfully");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.remarks
              ? `Remarks: ${error.response.data.remarks}`
              : "Error occurred while Posting transactions."
          );
          setErrorbarOpen(true);
        }
      },
    });
  };

  const handleLoad = (data) => {
    // setSearchFilter(data.id || "");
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

  const handleRowSelect = (row: IPOData) => {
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
      <Box>
        <Typography sx={{ fontSize: "16px", fontWeight: "bold" }}>
          Value Per Unit
        </Typography>
        <Typography variant="body1" sx={{ mt: 1 }}>
          {row.original.per_share_value}
        </Typography>
      </Box>

      <Box sx={{ ml: 3 }}>
        <Typography sx={{ fontSize: "16px", fontWeight: "bold" }}>
          Deposit Amount
        </Typography>
        <Typography variant="body1" sx={{ mt: 1 }}>
          {row.original.deposit_amount}
        </Typography>
      </Box>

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
    setSearchFilter("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
    reset();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchFilter(value);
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
        header: "Application Type",
        accessorKey: "share_application_type",
        cell: (data) => {
          const displayValue =
            data.row.original.share_application_type === "ipo"
              ? "IPO"
              : data.row.original.share_application_type === "right"
              ? "Right"
              : data.row.original.share_application_type === "fpo"
              ? "FPO"
              : "N/A";
          return (
            <Typography sx={{ fontSize: "0.85rem", textAlign: "left" }}>
              {displayValue || "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Stock Name",
        accessorKey: "stock_name",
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
              {data.row.original.stock_name || "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Applied Date",
        accessorKey: "apply_date",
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
              {data.row.original.apply_date?.split("T")[0] || "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Applied Units",
        accessorKey: "applied_units",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "right",
                width: "75px",
              }}
            >
              {parseFloat(
                data.row.original.applied_units || "N/A"
              ).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },
      {
        header: "Value Per Unit",
        accessorKey: "per_share_value",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "right",
                width: "80px",
              }}
            >
              {parseFloat(data.row.original.per_share_value).toLocaleString(
                undefined,
                { minimumFractionDigits: 2, maximumFractionDigits: 2 }
              )}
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
              {parseFloat(
                data.row.original.deposit_amount || "N/A"
              ).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },
      {
        header: "Alloted Units",
        accessorKey: "alloted_units",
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
              {parseFloat(data.row.original.alloted_units).toLocaleString(
                undefined,
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}
            </Typography>
          );
        },
      },
      {
        header: "Alloted Date",
        accessorKey: "alloted_date",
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
              {data.row.original.alloted_date?.split("T")[0] || "N/A"}
            </Typography>
          );
        },
      },

      {
        header: "Status",
        accessorKey: "status",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "left",
                width: "max-content",
                textTransform: "capitalize",
              }}
            >
              {data.row.original.status}
            </Typography>
          );
        },
      },
      {
        accessorKey: "created_by",
        header: "Entered By",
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
              {data.row.original.updated_by.username || "-"}
            </Typography>
          );
        },
      },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <React.Fragment>
      <Box
        sx={{ display: "flex", flexDirection: "column", gap: 1, paddingTop: 1 }}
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
            IPO/FPO/Right Share Allotment Posting List
          </Typography>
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
            baseURL={`/accounting/api/v1/ipo/list-allotted-approve-pending/?from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&search=${searchFilter}&page=${
              pagination.pageIndex + 1
            }&per_page=${pageSize}`}
            filename="Allotment Posting List.csv"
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
            <Box sx={{ mb: 0.5, mt: 2 }}>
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
            <Box sx={{}}>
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
                loading={IPOFPOPostingPending}
              />
            </Box>
          </Box>
        )}
      </Box>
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
    </React.Fragment>
  );
};

export default IPOAllotmentPosting;

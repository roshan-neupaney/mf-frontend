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
import debounce from "utils/Debounce";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";

import {
  useGetPendingLTPUpdateList,
  usePostApproveLTPUpdatePosting,
} from "services/LTPUpdate/LTPUpdateServices";
import ExportButton from "components/Button/ExportButton";
import { isEmptyValue } from "utils/EmptyValue";
import DropdownWithIcon from "components/Button/DropDown";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface DayCloseData {
  id: number;
  symbol: string;
  created_at: string;
  value: string;
  business_date: string;
  subRows?: DayCloseData[];
}

const LTPUpdatePosting = () => {
  const theme = useTheme();
  const { control, handleSubmit, setValue, reset } =
    useForm<FormData>({
      defaultValues: {
        remarks: "",
        id: "",
        startDate: dayjs(),
        endDate: dayjs(),
      },
    });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<string>("10");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState<
    DayCloseData[]
  >([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [portalType, setPortalType] = useState<string>("all");

  const { data: postingList } = useGetPendingLTPUpdateList(
    pagination?.pageIndex + 1,
    searchFilter ? searchFilter : "",
    pageSize,
    portalType,
  );
  const { mutate: ApproveLTPUpdate, isPending } =
    usePostApproveLTPUpdatePosting();

  const totalPages = Math.ceil(postingList?.count / Number(pageSize));

  const portalOptions = [
    { value: "all", label: "All" },
    { value: "stock", label: "Stock" },
    { value: "bond", label: "Bond" },
    { value: "mutual", label: "Mutual Fund" },
  ];


  const handleChangePortalType = (e) => {
    setPortalType(e.target.value);
    setPagination({ pageIndex: 0, pageSize: 10 });
    setSearchFilter("");
    setSelectedTransactions([]);
    reset();
 };


  useEffect(() => {
    setDisplayData(postingList?.results ?? []);
    if (postingList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (postingList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [postingList]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const payload = {
      pending_ltp_ids: [row.original.id],
      remarks: remarkValue,
    };

    ApproveLTPUpdate(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `LTP Update Posting for ${row.original.symbol} Approved Successfully.`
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
              : "Error occurred while Posting LTP."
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

  const handlePostTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }

    if(isEmptyValue(data.remarks)) {
      setErrorMessage("Please enter remarks");
      setErrorbarOpen(true);
      return;
    }

    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      pending_ltp_ids: selectedIds,
      remarks: data.remarks,
    };
    ApproveLTPUpdate(payload, {
      onSuccess: () => {
        setSuccessMessage(`LTP Update Posting Approved Successfully.`);
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting LTP."
          );
        }
      },
    });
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
    </Box>
  );

  const handleReset = () => {
    setSearchFilter("");
    setPortalType("all");
    setPagination({ pageIndex: 0, pageSize: 10 });
    setSelectedTransactions([]);
    reset();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchFilter(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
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
        header: "	Symbol",
        accessorKey: "symbol",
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
              {row?.original?.symbol || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Close Price",
        accessorKey: "value",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "60%",
              }}
            >
              {row?.original?.value || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Business Date",
        accessorKey: "business_date",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                width: "95px",
              }}
            >
              {row?.original?.business_date || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Created Date",
        accessorKey: "created_at",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                width: "95px",
              }}
            >
              {row?.original?.created_at.split("T")[0] || "-"}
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
              {data?.row?.original?.created_by?.full_name || "-"}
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
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 600,
            lineHeight: "19px",
            color: "#212121",
            textAlign: "center",
            width: "max-content",
            borderBottom: `1px solid ${theme.palette.secondary.main}`,
            mt: 3,
          }}
        >
          LTP Posting List
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            my: 2,
          }}
        >
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <Box sx={{ mt: 0.7 }}>
          <SearchText
            title="Search"
            onChange={(e) => debouncedSetId(e.target.value)}
            />
            </Box>

          <DropdownWithIcon
            options={portalOptions}
            value={portalType}
            onChange={handleChangePortalType}
           />
            </Box>

  
          <ExportButton
            baseURL={`/accounting/api/v1/parameters/list-approve-pending-ltp/?page=${pagination.pageIndex + 1}&symbol=${searchFilter ? searchFilter : ""}&per_page=${pagination.pageSize}`}
            filename="LTP Update Posting.csv"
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
            <Box sx={{ width: "50px", mt: 3, mb: 0.5 }}>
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
                loading={isPending}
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
    </>
  );
};

export default LTPUpdatePosting;

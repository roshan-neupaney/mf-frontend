import React, { useState, useCallback, useMemo, useEffect } from "react";
import dayjs from "dayjs";
import axios from "axios";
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
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import {
  useGetPendingStockTransferList,
  usePostUnlistedStockTransferApprove,
  usePostUnlistedStockTransferReject,
} from "services/TransferStock/TransferStockServices";
import { UnlistedShareData } from "constants/TransferStock/TransferStockTableHeader";
import ExportButton from "components/Button/ExportButton";
import { isEmptyValue } from "utils/EmptyValue";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface UnListedData extends UnlistedShareData {
  isSelected: boolean;
  subRows?: UnListedData[];
}

const StockTransaferPosting = () => {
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

  const [id, setId] = useState<string>("");
  const [prev, setPrev] = useState<boolean>(false);
  const [next, setNext] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  // const [loadClicked, setLoadClicked] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});

  const [displayData, setDisplayData] = useState<UnListedData[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<
    UnListedData[]
  >([]);

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: unlistedStockData,
    isSuccess: unlistedDataSuccess,
    // refetch,
  } = useGetPendingStockTransferList(id, pagination.pageIndex + 1, pageSize);

  const { mutate: PostingApprove, isPending: PostingPending } =
    usePostUnlistedStockTransferApprove();

  const { mutate: PostingReject } = usePostUnlistedStockTransferReject();

  const totalPageCount = Math.ceil(unlistedStockData?.count / pageSize);

  useEffect(() => {
    if (unlistedStockData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (unlistedStockData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [unlistedStockData]);

  useEffect(() => {
    if (unlistedDataSuccess) {
      setDisplayData(unlistedStockData?.results ?? []);
      if (!unlistedStockData || unlistedStockData?.length === 0) {
        setErrorMessage(
          "There is no Unlisted Stock Available for the given filter."
        );
        setErrorbarOpen(true);
      }
    }
  }, [unlistedStockData, searchData, unlistedDataSuccess, id]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      unlisted_share_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    PostingApprove(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `${row.original.symbol} has been transferred to Listed successfully.`
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        setErrorbarOpen(true);
        setErrorMessage(
          error.response.data.details
            ? error.response.data.details
            : "Error occurred while Stock Transfer Posting to Listed."
        );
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
      unlisted_share_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    PostingReject(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `${row.original.symbol} Stock Transfer Posting has been rejected successfully.`
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Stock Transfer Posting Reject.");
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
      unlisted_share_ids: selectedIds,
      remarks: data.remarks,
    };
    PostingApprove(payload, {
      onSuccess: () => {
        setSuccessMessage(
          "Stock have been transferred to Listed successfully."
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : error.response.data.remarks
              ? `Remarks : ${error.response.data.remarks}`
              : "Error occurred while Stock Transfer Posting to Listed."
          );
        }
        setErrorbarOpen(true);
      },
    });
  };

  const handleLoad = (data) => {
    setId(data.id);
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
    } else {
      setErrorMessage("Both start and end dates must be selected.");
      setErrorbarOpen(true);
    }
  };

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };
  const handleRowSelect = (row: UnListedData) => {
    setDisplayData((prevData) =>
      prevData.map((item) =>
        item.id === row.id ? { ...item, isSelected: !item.isSelected } : item
      )
    );

    setSelectedTransactions((prev) => {
      const isCurrentlySelected = prev.some((r) => r.id === row.id);
      if (isCurrentlySelected) {
        return prev.filter((r) => r.id !== row.id);
      } else {
        return [...prev, row];
      }
    });
  };

  const handleSelectAll = (checked: boolean): void => {
    setDisplayData((prevData) =>
      prevData.map((item) => ({ ...item, isSelected: checked }))
    );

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
          style={{
            color: remarks[row.original.id]?.trim() ? "green" : "gray",
          }}
        />
      </IconButton>
      <IconButton
        sx={{ ml: 1 }}
        onClick={() => handleRejectTransaction(row)}
        disabled={!remarks[row.original.id]?.trim()}
      >
        <CloseIcon
          style={{
            color: remarks[row.original.id]?.trim() ? "red" : "gray",
          }}
        />
      </IconButton>
    </Box>
  );

  const handleReset = () => {
    setId("");
    setPagination({pageIndex:0, pageSize:10});
    reset();
    // refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setPagination({pageIndex:0, pageSize:10});
      setSelectedTransactions([])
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
            checked={row.original.isSelected || false}
            onChange={() => handleRowSelect(row.original)}
          />
        ),
      },

      {
        header: "Symbol",
        accessorKey: "symbol",
      },
      {
        header: "Sector",
        accessorKey: "sector",
      },
      {
        header: "Units",
        accessorKey: "applied_units",
      },
      {
        header: "Purchase Price",
        accessorKey: "purchase_price",
      },
      {
        header: "Total Amount",
        accessorKey: "total_amount",
      },
      {
        header: "Share Type",
        accessorKey: "bonus_type",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                textTransform: "capitalize",
              }}
            >
              {data?.row?.original?.bonus_type === "ipo"
                ? "IPO"
                : data?.row?.original?.bonus_type === "fpo"
                ? "FPO"
                : data?.row?.original?.bonus_type}
            </Typography>
          );
        },
      },
      {
        header: "Status",
        accessorKey: "is_listed",
        cell: (data) => {
          return (
            <Typography
              sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
            >
              {data?.row?.original?.is_listed ? "Listed" : "Unlisted"}
            </Typography>
          );
        },
      },
      {
        header: "Allotment Date",
        accessorKey: "alloted_date",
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
              {data?.row?.original?.alloted_date?.split("T")[0] || "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Transfer Date",
        accessorKey: "transfer_date",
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
              {data?.row?.original?.transfer_date.split("T")[0] || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Transferred By",
        accessorKey: "transfered_by",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                width: "max-content",
                textTransform: "capitalize",
              }}
            >
              {data?.row?.original?.created_by.full_name || "N/A"}
            </Typography>
          );
        },
      },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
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
            Search Filters
          </Typography>
        </Box>
        <Box
          sx={{
            width: "100%",
            gap: 2,
            display: "flex",
          }}
        >
          <SearchText
            title="Search"
            onChange={(e) => debouncedSetId(e.target.value)}
          />
        </Box>
        <Box
        >
          <Box sx={{
            display:"flex",
            justifyContent:'space-between',
            alignItems: 'end'
          }}>
          <HeaderDesc title="Stock Transfer Posting List" />
          <ExportButton 
           baseURL={`/accounting/api/v1/parameters/approve-pending-transfer-share/?search=${id}&page=${pagination.pageIndex+1}&per_page=${pageSize}`}
           filename="Stock Transfer Posting List.csv"
           />
           </Box>
          {unlistedStockData?.results?.length === 0 ? (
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
          ) : (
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
            <Box sx={{ }}>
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
                loading={PostingPending}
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
      <ErrorBar
        snackbarOpen={errorbarOpen}
        message={errorMessage}
        setSnackbarOpen={setErrorbarOpen}
      />
    </>
  );
};

export default StockTransaferPosting;

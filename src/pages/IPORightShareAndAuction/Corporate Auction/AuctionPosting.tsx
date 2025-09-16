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
import { AuctiontTableHeaders } from "constants/Auction/AuctionTable";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import {
  useGetPendingAuctionList,
  usePostPendingAuctionPosting,
  usePostPendingAuctionReject,
} from "services/Auction/AuctionServices";
import ViewModal from "components/Modal/ViewModal";
import UploadFileViewModal from "components/Modal/UploadFileViewModal";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface AuctionData extends AuctiontTableHeaders {
  subRows?: AuctionData[];
}

const AuctionPosting = () => {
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
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState<
    AuctionData[]
  >([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: pendingAuctionList } = useGetPendingAuctionList(
    searchData.from_date,
    searchData?.to_date,
    searchFilter,
    pagination.pageIndex + 1,
    pageSize
  );

  const { mutate: ApprovePendingAuction, isPending: PendingAuction } =
    usePostPendingAuctionPosting();
  const { mutate: RejectPendingAuction } = usePostPendingAuctionReject();

  const totalPages = Math.ceil(pendingAuctionList?.count / pageSize);

  useEffect(() => {
    setDisplayData(pendingAuctionList?.results ?? []);
    if (pendingAuctionList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (pendingAuctionList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [pendingAuctionList]);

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

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original?.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original?.id;
    const payload = {
      auction_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    ApprovePendingAuction(payload, {
      onSuccess: () => {
        setSuccessMessage("Auction Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Auction entry."
          );
        }
      },
    });
    setRemarks((prev) => {
      const newRemarks = { ...prev };
      delete newRemarks[row.original?.id];
      return newRemarks;
    });
  };

  const handleRejectTransaction = (row: any) => {
    const remarkValue = remarks[row.original?.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original?.id;
    const payload = {
      auction_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectPendingAuction(payload, {
      onSuccess: () => {
        setSuccessMessage("Auction Rejected Successfully.");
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
      delete newRemarks[row.original?.id];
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
      auction_ids: selectedIds,
      remarks: data.remarks,
    };

    ApprovePendingAuction(payload, {
      onSuccess: () => {
        setSuccessMessage("Auction Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Auction entry."
          );
        }
      },
    });
  };

  const handleRowSelect = (row: AuctionData) => {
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

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };

  const renderExpandedRow = (row: any) => (
    <Box display="flex" alignItems="center">
      <TextField
        label="Enter Remarks"
        variant="outlined"
        size="small"
        value={remarks[row.original?.id] || ""}
        onChange={(e) => handleRemarkChange(row.original?.id, e.target.value)}
        sx={{ ml: 3 }}
      />
      <IconButton
        sx={{ ml: 1 }}
        onClick={() => handleApproveTransaction(row)}
        disabled={!remarks[row.original?.id]?.trim()}
      >
        <CheckIcon
          style={{ color: remarks[row.original?.id]?.trim() ? "green" : "gray" }}
        />
      </IconButton>
      <IconButton
        sx={{ ml: 1 }}
        onClick={() => handleRejectTransaction(row)}
        disabled={!remarks[row.original?.id]?.trim()}
      >
        <CloseIcon
          style={{ color: remarks[row.original?.id]?.trim() ? "red" : "gray" }}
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
    // refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchFilter(value);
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
            checked={selectedTransactions.some((r) => r.id === row.original?.id)}
            onChange={() => handleRowSelect(row.original)}
          />
        ),
      },
      {
        header: "Form Number",
        accessorKey: "application_form_number",
      },
      {
        header: "Stock Name",
        accessorKey: "stock_name",
      },
      {
        header: "Applied Date",
        accessorKey: "apply_date",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
                width: "max-content",
              }}
            >
              {data.row.original?.apply_date?.split("T")[0] ?? "-"}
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
                textAlign: "right",
                width: "70px",
              }}
            >
              {data.row.original?.applied_units}
            </Typography>
          );
        },
      },
      {
        header: "Per Share Value",
        accessorKey: "per_share_value",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
                width: "90px",
              }}
            >
              {data.row.original?.per_share_value}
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
                textAlign: "right",
                width: "90px",
              }}
            >
              {(data.row.original?.deposit_amount)?.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },
      {
        header: "Form Fee",
        accessorKey: "form_fee",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
                width: "53px",
              }}
            >
              {data.row.original?.form_fee}
            </Typography>
          );
        },
      },
      {
        header: "Entered By",
        accessorKey: "created_by",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "left",
                textTransform: "capitalize",
              }}
            >
              {data.row.original?.created_by.username || "N/A"}
            </Typography>
          );
        },
      },

          {
                header: "Actions",
                accessorKey: "actions",
                cell: (data) => {
                  const [openModal, setOpenModal] = useState<boolean>(false);
                  const [openUploadModal, setOpenUploadModal] = useState<boolean>(false);
      
                  const handleView = () => {
                    setOpenModal(true);
                  };
      
                  const handleViewFile = () => {
                    setOpenUploadModal(true);
                  };
      
                  const modalData: Record<string, any> = {
                    "Stock Name": data.row.original?.stock_name?.toString() || "N/A",
                    "Applied Units": data.row.original?.applied_units.toLocaleString(),
                    "Price Per Unit": data.row.original?.per_share_value,
                    "Deposit Amount": data.row.original?.deposit_amount.toLocaleString(),
                    "Form Fee": data.row.original?.form_fee.toLocaleString(),
                    "Applied Date": data.row.original?.apply_date?.split("T")[0] || "N/A",
                    "Bank Name": data.row.original?.bank_name?.toString() || "N/A",
                    "Bank Account Number": data.row.original?.bank_account_number?.toString() || "N/A",
                    "Transfer Charge": data.row.original?.transfer_charge?.toLocaleString() || "N/A",
                    "Cheque / Payment ID": data.row.original?.cheque_number?.toString() || "N/A",
                    "Status": data.row.original?.status?.toString() || "N/A",
                    // "Attached File": data.row.original?.attached_file || "N/A"
                    "Attached File": data.row.original?.attached_file ? (
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                        }}
                      >
                        <Typography
                          onClick={handleViewFile}
                          sx={{
                            fontSize: "15px",
                            fontWeight: 500,
                            textAlign: "left",
                            textTransform: "capitalize",
                            color: theme.palette.primary.main,
                            cursor: "pointer",
                          }}
                        >
                          {/* {data.row.original?.attached_file} */}
                          View File
                        </Typography>
                      </Box>
                    ) : (
                      "N/A"
                    ),
                  };
            
                  return (
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                      }}
                    >
                        <Box>
                          <ViewModal
                            open={openModal}
                            setOpen={setOpenModal}
                            data={modalData}
                          />
      
                          <UploadFileViewModal
                            open={openUploadModal}
                            setOpen={setOpenUploadModal}
                            path={data.row.original?.attached_file}
                          />
      
                          <Box
                            onClick={handleView}
                            sx={{
                              display: "flex",
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 0.3,
                              color: theme.palette.primary.main,
                              "&:hover": {
                                textDecoration: "underline",
                                cursor: "pointer",
                              },
                            }}
                          >      
                            <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                              View Details
                            </Typography>
                          </Box>
                        </Box>
                    </Box>
                  );
                },
              },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0, py: 1 }}>
        <Box sx={{}}>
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
            Auction Posting List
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
            baseURL={`/accounting/api/v1/auction/list-pending/?from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&search=${searchFilter}&page=${
              pagination.pageIndex + 1
            }&per_page=${pageSize}`}
            filename="Auction Posting List.csv"
          />
        </Box>

        <Box
          sx={{
            mt: 2,
          }}
        >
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
            <Box sx={{ mb: 0.5, mt: 3 }}>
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
                    placeholder="Enter remarks"
                  />
                )}
              />
            </Box>
            <Box sx={{ mt: 2 }}>
              <RoundedButton
                title1="Approve"
                onClick1={handleSubmit(handlePostTransaction)}
                loading={PendingAuction}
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

export default AuctionPosting;

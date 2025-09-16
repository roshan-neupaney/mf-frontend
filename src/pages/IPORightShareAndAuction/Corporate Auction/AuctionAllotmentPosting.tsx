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
import DateField from "components/DateFilter/DateField";
import ExportButton from "components/Button/ExportButton";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import {
  useGetPendingAuctionAllotmentList,
  usePostPendingAuctionAllotment,
  usePostPendingAuctionAllotmentReject,
} from "services/Auction/AuctionServices";
import ViewModal from "components/Modal/ViewModal";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface AuctionData {
  id: number;
  apply_date: string;
  stock: number;
  applied_units: number;
  per_share_value: number;
  share_application_type: string;
  stock_name: string;
  bank_name: string;
  application_form_fee: string;
  bank_account_number: string;
  subRows?: AuctionData[];
}

const AuctionAllotmentPosting = () => {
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

  const { data: pendingAuctionList } = useGetPendingAuctionAllotmentList(
    searchData.from_date,
    searchData?.to_date,
    searchFilter,
    pagination.pageIndex + 1,
    pageSize
  );

  const { mutate: ApprovePendingAuction, isPending: PendingAuction } =
    usePostPendingAuctionAllotment();
  const { mutate: RejectPendingAuction } =
    usePostPendingAuctionAllotmentReject();

  const totalPages = Math.ceil(pendingAuctionList?.count / pageSize);

  useEffect(() => {
    const filteredData = pendingAuctionList?.results || [];
    setDisplayData(filteredData);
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

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      auction_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    ApprovePendingAuction(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `Auction of ${row.original.stock_name} Approved Successfully.`
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        setErrorbarOpen(true);
        if (error?.response) {
          setErrorMessage(
            error.response.data.remarks
              ? "Remarks is required fields."
              : error.response.data.details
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
      auction_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectPendingAuction(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `Auction of ${row.original.stock_name} Rejected Successfully.`
        );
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
        setSuccessMessage("Auction Allotment Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        setErrorbarOpen(true);
        if (error?.response) {
          setErrorMessage(
            error.response.data.remarks
              ? "Remarks are required for all selected transactions."
              : error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting transactions."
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
        header: "Form Number",
        accessorKey: "application_form_number",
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
              {data.row.original.stock_name}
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
              sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
            >
              {data.row.original.apply_date?.split("T")[0] ?? "-"}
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
              {(data.row.original.applied_units)}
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
                fontWeight: 400,
                textAlign: "right",
                width: "88px",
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
              {parseFloat(data.row.original.deposit_amount).toLocaleString(
                undefined,
                { minimumFractionDigits: 2, maximumFractionDigits: 2 }
              )}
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
                width: "70px",
              }}
            >
              {(data.row.original.alloted_units)}
            </Typography>
          );
        },
      },
      {
        header: "Alloted Date",
        accessorKey: "alloted_date",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.alloted_date?.split("T")[0] ?? "-"}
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
              {data.row.original.created_by.username || "N/A"}
            </Typography>
          );
        },
      },
      // {
      //   header: "Approved By",
      //   accessorKey: "updated_by",
      //   cell: (data) => {
      //     return (
      //       <Typography
      //         sx={{
      //           fontSize: "14px",
      //           textAlign: "left",
      //           textTransform: "capitalize",
      //         }}
      //       >
      //         {data.row.original.updated_by.username || "N/A"}
      //       </Typography>
      //     );
      //   },
      // },
          {
          header: "Actions",
          accessorKey: "actions",
          cell: (data) => {
            const [openModal, setOpenModal] = useState<boolean>(false);

            const handleView = () => {
              setOpenModal(true);
            };

            const modalData: Record<string, any> = {
              "Application Form Number": data.row.original.application_form_number?.toString() || "N/A",
              "Stock Name": data.row.original.stock_name?.toString() || "N/A",
              "Applied Date": data.row.original.apply_date?.split("T")[0] || "N/A",
              "Applied Units": data.row.original.applied_units.toLocaleString(),
              "Price Per Unit": data.row.original.per_share_value,
              "Deposit Amount": data.row.original.deposit_amount.toLocaleString(),
              "Alloted Units": data.row.original.alloted_units.toLocaleString(),
              "Alloted Date": data.row.original.alloted_date?.split("T")[0] || "N/A",
              "Bank Name": data.row.original.bank_name?.toString() || "N/A",
              "Bank Account Number": data.row.original.bank_account_number?.toString() || "N/A",
              "Cheque / Payment ID": data.row.original.cheque_number?.toString() || "N/A",
              "Transfer Charge": data.row.original.transfer_charge?.toLocaleString() || "N/A",
              "Allotment Remark": data.row.original.allotment_remarks?.toString() || "N/A"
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
                        View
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
    <React.Fragment>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0, py: 1 }}>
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
           Auction Allotment Posting List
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
            baseURL={`/accounting/api/v1/auction/list-allotted-auction-pending/?from_date=${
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
                    placeholder="Enter remarks"
                  />
                )}
              />
            </Box>
            <Box sx={{}}>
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

export default AuctionAllotmentPosting;

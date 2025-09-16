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
import { IPOData } from "constants/Ipo/IpoTable";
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
  useGetPendingIPOFPOList,
  usePostPendingIPOFPOPosting,
  usePostPendingIPOFPOReject,
} from "services/ipo/ipoServices";
import ViewModal from "components/Modal/ViewModal";
import UploadFileViewModal from "components/Modal/UploadFileViewModal";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface IPOPostingData extends IPOData {
  subRows?: IPOData[];
}

const IPOPosting = () => {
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
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState<IPOPostingData[]>([]);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState<
    IPOPostingData[]
  >([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: IpoFpoPendingList } = useGetPendingIPOFPOList(
    searchData.from_date,
    searchData?.to_date,
    searchFilter,
    pagination.pageIndex + 1,
    pageSize
  );
  const { mutate: IPOFPOPostingApprove, isPending: IPOFPOPostingPending } =
    usePostPendingIPOFPOPosting();
  const { mutate: IPOFPOPostingReject } = usePostPendingIPOFPOReject();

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

    IPOFPOPostingApprove(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting IPO/FPO/Right Share entry."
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
      ipo_rights_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    IPOFPOPostingReject(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage(
          "Error occurred while Rejecting IPO/FPO/Right Share entry."
        );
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
      ipo_rights_ids: selectedIds,
      remarks: data.remarks,
    };
    IPOFPOPostingApprove(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting IPO/FPO/Right Share entry."
          );
        }
      },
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
      {/* <Box>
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
      </Box> */}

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
        accessorKey: "share_application_type",
        header: "Application Type",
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
        accessorKey: "stock_name",
        header: "Stock Name",
      },
      {
        accessorKey: "apply_date",
        header: "Applied Date",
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
        accessorKey: "applied_units",
        header: "Applied Units",
      },
      {
        accessorKey: "per_share_value",
        header: "Value Per Unit",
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
              {Number(data.row.original.deposit_amount ?? "N/A").toLocaleString(
                undefined,
                { minimumFractionDigits: 2, maximumFractionDigits: 2 }
              )}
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
              {data.row.original.created_by.username || "-"}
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
              "Application No.": data.row.original.id?.toString() || "N/A",
              "Share Application Type":
                data.row.original.share_application_type === "ipo"
                  ? "IPO"
                  : data.row.original.share_application_type === "right"
                  ? "Right"
                  : data.row.original.share_application_type === "fpo"
                  ? "FPO"
                  : data.row.original.share_application_type?.toString() || "NA",
              "Stock Name": data.row.original.stock_name?.toString() || "N/A",
              "Applied Units": data.row.original.applied_units.toLocaleString(),
              "Price Per Unit": data.row.original.per_share_value,
              "Deposit Amount": data.row.original.deposit_amount.toLocaleString(),
              "Applied Date": data.row.original.apply_date?.split("T")[0] || "N/A",
              "Bank Name": data.row.original.bank_name?.toString() || "N/A",
              "Bank Account Number": data.row.original.bank_account_number?.toString() || "N/A",
              "Cheque / Payment ID": data.row.original.cheque_number?.toString() || "N/A",
              "Status": data.row.original.status?.toString() || "N/A",
              // "Attached File": data.row.original.attached_file || "N/A"
              "Attached File": data.row.original.attached_file ? (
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
                    {/* {data.row.original.attached_file} */}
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
                      path={data.row.original.attached_file}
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
    <React.Fragment>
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
            IPO/FPO/Right Share Posting List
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
              gap: 3,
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
            baseURL={`/accounting/api/v1/ipo/list-pending/?from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&search=${searchFilter}&page=${
              pagination.pageIndex + 1
            }&per_page=${pageSize}`}
            filename="IPO_FPO_Right_Share_Posting.csv"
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
                    sx={{ width: "250px" }}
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
          message={"Successfully Submitted!"}
          setSnackbarOpen={setSnackbarOpen}
        />
      )}
      <ErrorBar
        snackbarOpen={errorbarOpen}
        message={errorMessage}
        setSnackbarOpen={setErrorbarOpen}
      />
    </React.Fragment>
  );
};

export default IPOPosting;

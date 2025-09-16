import React, { useState, useMemo, useEffect } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  Checkbox,
  IconButton,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { Empty } from "antd";
import { Visibility } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import CheckIcon from "@mui/icons-material/Check";

import DateFormatter from "utils/DateFormatter";
import { isEmptyValue } from "utils/EmptyValue";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import TableModal from "components/Modal/TableModal";
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent from "components/Table/Posting Table/TableComponent";
import {
  useGetJournalDetails,
  useGetPendingJournalEntriesList,
  usePostApprovePendingJournalEntry,
  usePostRejectPendingJournalEntry,
} from "services/Journal Entries/journalEntriesListServices";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

const JournalVoucherPosting = () => {
  const theme = useTheme();

  const { control, handleSubmit, reset } = useForm<FormData>({
    defaultValues: {
      remarks: "",
      id: "",
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [displayData, setDisplayData] = useState([]);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [entryId, setEntryId] = useState(null);
  const [modalData, setModalData] = useState([]);
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const {
    data: postingList,
    isSuccess: entryListSuccess,
    refetch,
  } = useGetPendingJournalEntriesList(
    searchData?.from_date,
    searchData.to_date,
    pagination.pageIndex + 1,
    pageSize
  );

  const { data: entryDetailData, isSuccess: entryDetailSuccess } =
    useGetJournalDetails(entryId);

  const { mutate: ApproveJournalEntry, isPending: journalentryApprovePending } =
    usePostApprovePendingJournalEntry();
  const { mutate: RejectPendingJournalentry } =
    usePostRejectPendingJournalEntry();

  const totalPageCount = Math.ceil(postingList?.responseData?.count / pageSize);

  useEffect(() => {
    if (postingList?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (postingList?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [postingList, entryListSuccess]);

  useEffect(() => {
    if (entryListSuccess) {
      const tempData = postingList?.responseData?.results?.map((item) => ({
        entryNo: item.id,
        transactionDate: item.transaction_date.split("T")[0],
        transactionTime: item.created_at,
        entryBy: item.entered_by,
        drAmt: item.dr_total.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,"),
        crAmt: item.cr_total.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,"),

        description:
          item.narration !== null && item.narration !== ""
            ? item.narration
            : item.entries.map((entry) => entry.description).slice(0, 1),
      }));

      setDisplayData(tempData);
    }
  }, [entryDetailData, entryListSuccess, postingList]);

  useEffect(() => {
    if (entryDetailSuccess) {
      const tempData = entryDetailData?.responseData?.entries?.map(
        (item, index) => ({
          sn: index + 1,
          ledgerHead: item.sub_ledger_head,
          drAmt: item.dr !== null ? item.dr : "",
          crAmt: item.cr !== null ? item.cr : "",
          desc: item.description,
        })
      );

      setModalData(tempData);
    }
  }, [entryDetailData, entryDetailSuccess]);

  const handleEntry = async (id: number) => {
    setEntryId(id);
    setModalOpen(true);
  };

  useEffect(() => {
    if (entryDetailSuccess) {
      const tempData = entryDetailData?.responseData?.entries?.map(
        (item, index) => ({
          sn: index + 1,
          ledgerHead: item.sub_ledger_head,
          drAmt: item.dr !== null ? item.dr : "",
          crAmt: item.cr !== null ? item.cr : "",
          desc: item.description,
        })
      );

      setModalData(tempData);
    }
  }, [entryDetailData, entryDetailSuccess]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.entryNo] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const payload = {
      pending_journal_entry_ids: [Number(row.original.entryNo)],
      remarks: remarkValue,
    };

    ApproveJournalEntry(payload, {
      onSuccess: () => {
        setSuccessMessage("Journal Entry Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Journal Entry transactions."
          );
        }
      },
    });
    setRemarks((prev) => {
      const newRemarks = { ...prev };
      delete newRemarks[row.original.entryNo];
      return newRemarks;
    });
  };

  const handleRejectTransaction = (row: any) => {
    const remarkValue = remarks[row.original.entryNo] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const payload = {
      pending_journal_entry_ids: [Number(row.original.entryNo)],
      remarks: remarkValue,
    };

    RejectPendingJournalentry(payload, {
      onSuccess: () => {
        setSuccessMessage("Journal Entry Rejected Successfully.");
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
      delete newRemarks[row.original.entryNo];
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

    const selectedIds = selectedTransactions.map((row) => row.entryNo);
    const payload = {
      pending_journal_entry_ids: selectedIds,
      remarks: data.remarks,
    };

    ApproveJournalEntry(payload, {
      onSuccess: () => {
        setSuccessMessage("Journal Entry Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Journal Entry transactions."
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
      }
      setPagination({ pageIndex: 0, pageSize: 10 });
      setSelectedTransactions([]);
    }
  };

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };
  const handleRowSelect = (row: any) => {
    setSelectedTransactions((prev) => {
      const existingItemIndex = prev.findIndex(
        (r) => r.entryNo === row.entryNo || r.entryNo === row.id
      );

      if (existingItemIndex !== -1) {
        const updatedSelections = prev.filter(
          (r) => r.entryNo !== row.entryNo && r.entryNo !== row.id
        );

        return updatedSelections;
      } else {
        const newSelection = {
          entryNo: row.entryNo || row.id,
          transactionDate: row.transactionDate || row.created_at,
          description: row.description || row.narration,
          drAmt: row.drAmt,
          crAmt: row.crAmt,
          ...row,
        };

        const updatedSelections = [...prev, newSelection];
        return updatedSelections;
      }
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allSelectedRows = displayData.map((row) => ({
        entryNo: row.entryNo,
        transactionDate: row.transactionDate,
        description: row.description,
        drAmt: row.drAmt,
        crAmt: row.crAmt,
        ...row,
      }));

      setSelectedTransactions(allSelectedRows);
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
        value={remarks[row.original.entryNo] || ""}
        onChange={(e) =>
          handleRemarkChange(row.original.entryNo, e.target.value)
        }
        sx={{ ml: 3 }}
      />
      <IconButton
        sx={{ ml: 1 }}
        onClick={() => handleApproveTransaction(row)}
        disabled={!remarks[row.original.entryNo]?.trim()}
      >
        <CheckIcon
          style={{
            color: remarks[row.original.entryNo]?.trim() ? "green" : "gray",
          }}
        />
      </IconButton>
      <IconButton
        sx={{ ml: 1 }}
        onClick={() => handleRejectTransaction(row)}
        disabled={!remarks[row.original.entryNo]?.trim()}
      >
        <CloseIcon
          style={{
            color: remarks[row.original.entryNo]?.trim() ? "red" : "gray",
          }}
        />
      </IconButton>
    </Box>
  );

  const handleReset = () => {
    setSearchData({
      from_date: "",
      to_date: "",
    });
    reset();
    refetch();
  };

  const columns = useMemo(
    () => [
      {
        id: "select",
        header: () => (
          <Checkbox
            sx={{
              width: "5px",
              height: "5px",
              "& .MuiSvgIcon-root": { fontSize: 19 },
            }}
            checked={
              displayData.length > 0 &&
              selectedTransactions.length === displayData.length
            }
            indeterminate={
              selectedTransactions.length > 0 &&
              selectedTransactions.length < displayData.length
            }
            onChange={(e) => {
              handleSelectAll(e.target.checked);
            }}
          />
        ),
        cell: ({ row }) => {
          const isSelected = selectedTransactions.some(
            (selectedRow) =>
              selectedRow.entryNo === row.original.entryNo ||
              selectedRow.entryNo === row.original.id
          );

          return (
            <Checkbox
              sx={{
                width: "5px",
                height: "5px",
                "& .MuiSvgIcon-root": { fontSize: 19 },
              }}
              checked={isSelected}
              onChange={() => {
                handleRowSelect(row.original);
              }}
            />
          );
        },
      },
      {
        header: "Transaction Date",
        accessorKey: "transactionDate",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
            >
              {" "}
              {row?.original?.transactionDate.split("T")[0]}{" "}
            </Typography>
          );
        },
      },
      {
        header: "Timestamp",
        accessorKey: "transactionTime",
        cell: ({ row }) => {
          const transactionDate = new Date(row?.original?.transactionTime);
          const nepaliTime = transactionDate.toLocaleTimeString("en-US");
          return (
            <Typography
              sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
            >
              {nepaliTime}
            </Typography>
          );
        },
      },
      {
        header: "Description",
        accessorKey: "description",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400, maxWidth: "200px", mr: 2 }}>
              {" "}
              {row?.original?.description}{" "}
            </Typography>
          );
        },
      },

      {
        header: "Dr Amount",
        accessorKey: "drAmt",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                width: "60px",
                fontSize: "14px",
                fontWeight: 400,
                mr: 8,
              }}
            >
              {" "}
              {row?.original?.drAmt}{" "}
            </Typography>
          );
        },
      },
      {
        header: "Cr Amount",
        accessorKey: "crAmt",
        cell: ({ row }) => {
          return (
            <Typography
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                width: "60px",
                fontSize: "14px",
                fontWeight: 400,
                mr: 2,
              }}
            >
              {" "}
              {row?.original?.crAmt}{" "}
            </Typography>
          );
        },
      },
      {
        header: "Entry By",
        accessorKey: "entered_by",
        cell: ({ row }) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {row?.original?.entryBy ? row?.original?.entryBy : "-"}
            </Typography>
          );
        },
      },
      {
        header: "Action",
        accessorKey: "action",
        cell: ({ row }) => {
          return (
            <Box
              onClick={() => handleEntry(row.original.entryNo)}
              sx={{
                display: "flex",
                justifyContent: "flex-start",
                alignItems: "center",
                gap: 0.5,
                textAlign: "start",
                color: theme.palette.primary[700],
                "&:hover": {
                  textDecoration: "underline",
                  cursor: "pointer",
                },
              }}
            >
              <Visibility sx={{ fontSize: "14px", fontWeight: 600 }} />
              <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                View
              </Typography>
            </Box>
          );
        },
      },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <>
      <TableModal
        open={modalOpen}
        handleClose={() => setModalOpen(false)}
        data={modalData}
        cheque_number={entryDetailData?.responseData?.cheque_number || ""}
        narration={entryDetailData?.responseData?.narration || ""}
        filePath={entryDetailData?.responseData?.file}
      />

      <Box
        sx={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 1 }}
      >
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
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "end",
          }}
        >
          <DateField
            control={control}
            dateLabel1="Date (From)"
            dateLabel2="Date (To)"
          />
          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        <Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "end",
            }}
          >
            <HeaderDesc title="Pending Journal Entries" />
            <ExportButton
              baseURL={`/accounting/api/v1/accounting/journals/list-pending?from_date=${
                searchData.from_date
              }&to_date=${searchData.to_date}&page=${
                pagination.pageIndex + 1
              }&per_page=${pageSize}`}
              filename="Pending Journal Entries.csv"
            />
          </Box>
          {displayData?.length > 0 ? (
            <TableComponent
              data={displayData ?? []}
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
            <Box sx={{ mt: 2 }}>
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
            <Box sx={{ mb: 1 }}>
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
                loading={journalentryApprovePending}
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

export default JournalVoucherPosting;

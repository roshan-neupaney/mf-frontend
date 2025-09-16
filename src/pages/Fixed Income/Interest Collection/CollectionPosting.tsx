import React, { useState, useCallback, useMemo, useEffect } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  IconButton,
  MenuItem,
  Select,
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
import { InterestCollectionTableHeadersEntry } from "./InterestCollection";
import TableComponent, {
  IndeterminateCheckbox,
} from "../../../components/Table/Posting Table/TableComponent";

import {
  useGetInterestCollectionPostingList,
  usePostApproveInterestCollectionPosting,
  usePostRejectInterestCollectionPosting,
} from "services/InterestCollection/InterestCollectionServices";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  interest_type: string;
  startDate: object;
  endDate: object;
}

interface CollectionData extends InterestCollectionTableHeadersEntry {
  subRows?: InterestCollectionTableHeadersEntry[];
}

const CollectionPosting = () => {
  const theme = useTheme();

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormData>({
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
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [interestType, setInterestType] = useState<string>(" ");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState<CollectionData[]>([]);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState<
    CollectionData[]
  >([]);

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: postingList } = useGetInterestCollectionPostingList(
    searchData.from_date,
    searchData?.to_date,
    interestType === " " ? "" : interestType,
    pagination.pageIndex + 1,
    id,
    pageSize
  );
  const { mutate: interestCollectionApprove, isPending: ICApprovalPending } =
    usePostApproveInterestCollectionPosting();

  const { mutate: RejectPendingICPosting } =
    usePostRejectInterestCollectionPosting();

  const totalPageCount = Math.ceil(postingList?.responseData.count / pageSize);

  useEffect(() => {
    setDisplayData(postingList?.responseData?.results || []);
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
  }, [postingList]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const payload = {
      pending_ic_ids: [row.original.id],
      remarks: remarkValue,
    };

    interestCollectionApprove(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `Interest Collection Posting for ${row.original.interest_name} Approved Successfully.`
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
              : "Error occurred while Posting Intesrest Collection entry."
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
      pending_ic_ids: [row.original.id],
      remarks: remarkValue,
    };

    RejectPendingICPosting(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `Interest Collection Posting for ${row.original.interest_name} Rejected Successfully.`
        );

        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Posting transactions.");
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
      pending_ic_ids: selectedIds,
      remarks: data.remarks,
    };

    interestCollectionApprove(payload, {
      onSuccess: () => {
        setSuccessMessage(`Interest Collection Posting Approved Successfully.`);

        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Interest Collection entry."
          );
        }
      },
    });
  };

  const handleChangeInterest = (e: { target: { value: any } }) => {
    const newSchemafield = e.target.value as string;
    setInterestType(newSchemafield);
    setPagination({ pageIndex: 0, pageSize: 10 });
    setSelectedTransactions([]);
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

  const handleRowSelect = (row: CollectionData) => {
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
    reset();
    setInterestType(" ");
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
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
        header: "Collected Date",
        accessorKey: "interest_collected_date",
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
              {data?.row?.original?.interest_collected_date?.split("T")[0] ||
                "-"}
            </Typography>
          );
        },
      },
      {
        header: "Name",
        accessorKey: "interest_name",
      },
      {
        header: "Interest Type",
        accessorKey: "interest_type",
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
              {data?.row?.original?.interest_type?.replace("_", " ") || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Deposit Amount",
        accessorKey: "deposit_amount",
        cell: (data) => {
          const CallAccount = data.row.original.interest_type;
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "60%",
              }}
            >
              {CallAccount === "call_account"
                ? "-"
                : Number(data.row.original.deposit_amount)?.toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "Interest Rate",
        accessorKey: "interest_rate",
      },
      {
        header: "Interest Accrued",
        accessorKey: "accrued_interest",
      },
      {
        header: "Interest Received",
        accessorKey: "adjusted_amount",
      },
      {
        header: "Interest Frequency",
        accessorKey: "interval",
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
              {data.row.original.interval ?? "N/A"}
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
                textTransform: "capitalize",
              }}
            >
              {data?.row?.original?.maturity_date || "-"}
            </Typography>
          );
        },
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
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          paddingTop: 1,
        }}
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
          Interest Details
        </Typography>

        <Box sx={{ width: "80%", my: 1 }}>
          <TypographyLabel title={"Interest Type"} />
          <Controller
            name="interest_type"
            control={control}
            defaultValue="fix_deposit"
            render={({ field }) => (
              <Select
                {...field}
                size="small"
                sx={{ width: "245px" }}
                onChange={handleChangeInterest}
                value={interestType}
              >
                <MenuItem value=" ">All</MenuItem>
                <MenuItem value="fix_deposit">Fixed Deposit</MenuItem>
                <MenuItem value="call_account">Call Account</MenuItem>
                <MenuItem value="debenture">Bond and Debenture</MenuItem>
              </Select>
            )}
          />
          <Typography variant="caption" color="error">
            {errors.interest_type?.message}
          </Typography>
        </Box>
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
            Pending Interests
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            // maxWidth: "1900px",
            my: 0,
            // width: { sm: "100%", md: "110%", lg: "165%" },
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
            baseURL={`/accounting/api/v1/fix-deposit/list-pending-approve-interest-collection/?interest_type=${
              interestType === " " ? "" : interestType
            }&page=${pagination.pageIndex + 1}&search=${id}&from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&per_page=${pageSize}`}
            filename="Interest Collection Posting List.csv"
          />
        </Box>

        <Box
          sx={{
          }}
        >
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
            <Box sx={{ mt: 0, mb: 0.5 }}>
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
            <Box sx={{ mt: 2 }}>
              <RoundedButton
                title1="Approve"
                onClick1={handleSubmit(handlePostTransaction)}
                loading={ICApprovalPending}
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

export default CollectionPosting;

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";

import {
  useGetPendingBondAndDebentureSettlementList,
  usePostBondAndDebentureSettlementApprove,
  usePostBondAndDebentureSettlementReject,
} from "services/BondAndDebenture/BondAndDebenture";

interface FormData {
  remarks: string;
  id: string;
  startDate: object;
  endDate: object;
}

interface BondDebentureSettlement {
  id: number;
  bond_name: string;
  bond_symbol: string;
  bank_name: string;
  bank_account: string;
  settlement_date: string;
  created_date: string;
  txn_type: string;
  amount: string;
  payment_id: string;
  subRows?: BondDebentureSettlement[];
}

const BondAndDebentureSettlementPosting = () => {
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
  const [searchValue, setSearchValue] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [selectedTransactions, setSelectedTransactions] = useState<
    BondDebentureSettlement[]
  >([]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: pendingBondDebentureSettlmentList } =
    useGetPendingBondAndDebentureSettlementList(
      searchValue,
      pagination.pageIndex + 1,
      searchData.from_date,
      searchData.to_date,
      pageSize
    );
  const {
    mutate: ApproveBondDebentureSettlement,
    isPending: PendingApprovedBondSettlement,
  } = usePostBondAndDebentureSettlementApprove();
  const { mutate: RejectBondDebentureSettlement } =
    usePostBondAndDebentureSettlementReject();

  const totalPageCount = Math.ceil(
    pendingBondDebentureSettlmentList?.meta?.count / pageSize
  );

  useEffect(() => {
    if (pendingBondDebentureSettlmentList?.meta?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (pendingBondDebentureSettlmentList?.meta?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [pendingBondDebentureSettlmentList]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }

    const selectedIds = row.original.id;
    const payload = {
      settlement_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    ApproveBondDebentureSettlement(payload, {
      onSuccess: () => {
        setSuccessMessage("Bond/Debenture Settlement Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Bond/Debenture Settlement."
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
      settlement_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectBondDebentureSettlement(payload, {
      onSuccess: () => {
        setSuccessMessage("Bond/Debenture Settlement Rejected Successfully.");
        setSnackbarOpen(true);

        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorMessage(
          "Error occurred while Rejecting Bond/Debenture Settlement."
        );
        setErrorbarOpen(true);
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
      settlement_ids: selectedIds,
      remarks: data.remarks,
    };

    ApproveBondDebentureSettlement(payload, {
      onSuccess: () => {
        setSuccessMessage("Bond/Debenture Settlement Approved Successfully.");
        setSnackbarOpen(true);

        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Bond/Debenture Settlement."
          );
        }
      },
    });
  };

  useEffect(() => {
    if (pendingBondDebentureSettlmentList?.responseData) {
      setDisplayData(pendingBondDebentureSettlmentList?.responseData);
    } else {
      setDisplayData([]);
    }
  }, [pendingBondDebentureSettlmentList]);

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };

  const handleRowSelect = (row: BondDebentureSettlement) => {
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
    setSearchValue("");
    setSearchData(null);
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setPagination({ pageIndex: 0, pageSize: 10 });
    reset();
  };

  const handleLoad = (data) => {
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
      }
      setPagination({ pageIndex: 0, pageSize: 10 });
      setSelectedTransactions([]);
    }
  };

  const debouncedSetValue = useCallback(
    debounce((value) => {
      setSearchValue(value);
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
        accessorKey: "bond_name",
        header: "Symbol",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px" }}>
            {row?.original?.bond_name}
          </Typography>
        ),
      },
      {
        accessorKey: "broker_code",
        header: "Broker Code",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px" }}>
            {row?.original?.broker_code || "-"}
          </Typography>
        ),
      },
      {
        accessorKey: "txn_type",
        header: "Type",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textTransform: "capitalize",
              }}
            >
              {data.row.original.txn_type || "N/A"}
            </Typography>
          );
        },
      },
      {
        accessorKey: "txn_units",
        header: "Units",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
              }}
            >
              {Number(data.row.original.txn_units).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },

      {
        accessorKey: "txn_price",
        header: "Rate",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
              }}
            >
              {Number(data.row.original.txn_price).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },
      {
        accessorKey: "base_amt",
        header: "Base Price",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
              }}
            >
              {Number(data.row.original.base_amt).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },
      {
        accessorKey: "broker_charge",
        header: "Broker Charge",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.broker_charge).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        accessorKey: "sebon_charge",
        header: "SEBON Charge",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.sebon_charge).toLocaleString()}
          </Typography>
        ),
      },
      {
        accessorKey: "dp_charge",
        header: "DP Charge",
      },
      {
        accessorKey: "cgt_amt",
        header: "CGT",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.cgt_amt).toLocaleString()}
          </Typography>
        ),
      },
      {
        accessorKey: "total_amt",
        header: "Total Amount",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
              }}
            >
              {Number(data.row.original.total_amt).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Typography>
          );
        },
      },
      {
        accessorKey: "wacc",
        header: "WACC Rate",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "right",
              }}
            >
              {Number(data.row.original.wacc).toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 4,
              })}
            </Typography>
          );
        },
      },
      {
        header: "Settlement Date",
        accessorKey: "settlement_date",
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
              {data.row.original.settlement_date?.split("T")[0] || "N/A"}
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
          List of Pending Bond and Debenture Settlement
        </Typography>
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
              onChange={(e) => debouncedSetValue(e.target.value)}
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
            baseURL={`/accounting/api/v1/bonds/list-pending-settlements?search=${searchValue}&from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&page=${
              pagination.pageIndex + 1
            }&per_page=${pageSize}`}
            filename="Bond/Debenture Settlement Posting List.csv"
          />
        </Box>

        <Box>
        
          {pendingBondDebentureSettlmentList?.responseData?.length > 0 ? (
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
                Bulk Posting
              </Typography>
            </Box>
            <Box sx={{ mb: 0.5 }}>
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
                loading={PendingApprovedBondSettlement}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default BondAndDebentureSettlementPosting;

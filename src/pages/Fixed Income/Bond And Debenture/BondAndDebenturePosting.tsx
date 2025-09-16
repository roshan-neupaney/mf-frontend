import React, { useState, useCallback, useMemo, useEffect } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { Empty } from "antd";
import TuneIcon from "@mui/icons-material/Tune";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

import debounce from "utils/Debounce";
import { isEmptyValue } from "utils/EmptyValue";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import { axiosInstance } from "config/axiosInstance";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DropdownWithIcon from "components/Button/DropDown";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import {
  useGetPendingBondAndDebentureList,
  usePostBondAndDebenturePostingApprove,
  usePostBondAndDebentureReject,
} from "services/BondAndDebenture/BondAndDebenture";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface StockTransaction {
  id: number;
  bond_name: string;
  txn_type: string;
  txn_units: string;
  txn_price: string;
  created_at: string;
  base_amt: string;
  broker_charge: string;
  sebon_charge: string;
  dp_charge: string;
  cgt_amt: string;
  total_amt: string;
  subRows?: StockTransaction[];
}

const txnOptions = [
  { value: "all", label: "All" },
  { value: "purchase", label: "Purchase" },
  { value: "sell", label: "Sell" },
];

const stateOptions = [
  { value: "all", label: "All" },
  { value: "listed", label: "Listed" },
  { value: "unlisted", label: "Unlisted" },
];

const BondAndDebenturePosting = () => {
  const theme = useTheme();
  const { control, handleSubmit, setValue } = useForm<FormData>({
    defaultValues: {
      remarks: "",
      id: "",
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [state, setState] = useState<string>("all");
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [bondName, setBondName] = useState<string>("");
  const [txnType, setTxnType] = useState<string>("all");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [broker, setBroker] = useState<string>("Select Broker");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [brokerCodeDropdown, setBrokerCodeDropdown] = useState<any[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<
    StockTransaction[]
  >([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: pendingBondDebentureList } = useGetPendingBondAndDebentureList(
    bondName ?? "",
    txnType,
    state,
    broker === "Select Broker" ? "" : broker,
    pagination.pageIndex + 1,
    pageSize
  );
  const { mutate: PendingBondDebentureApprove, isPending: PostingBondPending } =
    usePostBondAndDebenturePostingApprove();
  const { mutate: RejectBondDebenture } = usePostBondAndDebentureReject();

  const totalPageCount = Math.ceil(
    pendingBondDebentureList?.meta?.count / pageSize
  );

  useEffect(() => {
    if (pendingBondDebentureList?.meta?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (pendingBondDebentureList?.meta?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [pendingBondDebentureList]);

  useEffect(() => {
    setDisplayData(
      pendingBondDebentureList ? pendingBondDebentureList?.responseData : []
    );
  }, [
    bondName,
    pendingBondDebentureList?.responseData,
    pendingBondDebentureList,
  ]);

  useEffect(() => {
    const fetchBrokerCodes = async () => {
      try {
        const response = await axiosInstance.get(
          "/accounting/api/v1/parameters/broker-list"
        );
        if (response.data.isSuccess) {
          setBrokerCodeDropdown(response.data.responseData);
        }
      } catch (error) {
        console.error("Error fetching broker codes:", error);
      }
    };

    fetchBrokerCodes();
  }, []);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      bond_txn_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    PendingBondDebentureApprove(payload, {
      onSuccess: () => {
        setSuccessMessage("Bond and Debenture Entry Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Bond/Debenture entry."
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
      bond_txn_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectBondDebenture(payload, {
      onSuccess: () => {
        setSuccessMessage("Bond/Debenture Entry Rejected Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while rejecting Bond/Debenture Entry.");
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
      bond_txn_ids: selectedIds,
      remarks: data.remarks,
    };

    PendingBondDebentureApprove(payload, {
      onSuccess: () => {
        setSuccessMessage("Bond/Debenture Entry Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Bond/Debenture entry."
          );
        }
      },
    });
  };

  // const handleLoad = (data) => {
  //   setBondName(data.id || "");
  // };

  const handleRemarkChange = (rowId: string, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };

  const handleRowSelect = (row: StockTransaction) => {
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

  const handleChangeTxnType = (e: SelectChangeEvent<typeof txnType>) => {
    setTxnType(e.target.value);
  };

  const handleChangeState = (e: SelectChangeEvent<typeof state>) => {
    setState(e.target.value);
  };

  const handleChangeBrokerCode = (e: SelectChangeEvent<typeof broker>) => {
    setBroker(e.target.value);
  };

  const brokerOptions = brokerCodeDropdown.map((broker) => ({
    value: broker.broker_code,
    label: broker.broker_name + " (" + broker.broker_code + ")",
  }));

  const handleReset = () => {
    setBondName("");
    setTxnType("all");
    setState("all");
    setBroker("Select Broker");
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setBondName(value ? value : "");
      setValue("id", value);
      setPagination({ pageIndex: 0, pageSize: 10 });
      setSelectedTransactions([]);
    }, 500),
    [setValue]
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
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
        header: "Symbol",
        accessorKey: "bond_name",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px" }}>
            {row.original.bond_name}
          </Typography>
        ),
      },
      {
        header: "Type",
        accessorKey: "txn_type",
        cell: ({ row }) => (
          <Typography sx={{ textTransform: "capitalize", fontSize: "14px" }}>
            {row.original.txn_type}
          </Typography>
        ),
      },
      {
        header: "Broker ",
        accessorKey: "broker_code",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px" }}>
            {row?.original?.broker_code || "-"}
          </Typography>
        ),
      },
      {
        header: "Transaction Date",
        accessorKey: "txn_date",
        cell: ({ row }) => formatDate(row.original.txn_date),
      },
      {
        header: "Units",
        accessorKey: "txn_units",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px" }}>
            {Number(row.original.txn_units).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },

      {
        header: "Rate",
        accessorKey: "txn_price",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.txn_price).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        header: "Amount",
        accessorKey: "base_amt",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.base_amt).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        header: "Broker Charge",
        accessorKey: "broker_charge",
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
        header: "SEBON Charge",
        accessorKey: "sebon_charge",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.sebon_charge).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        header: "DP Charge",
        accessorKey: "dp_charge",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.dp_charge)}
          </Typography>
        ),
      },
      {
        header: "CGT",
        accessorKey: "cgt_amt",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.cgt_amt).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        header: "Total Amount",
        accessorKey: "total_amt",
        cell: ({ row }) => (
          <Typography sx={{ fontSize: "14px", textAlign: "right" }}>
            {Number(row.original.total_amt).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        ),
      },
      {
        header: "Entry By",
        accessorKey: "entered_by",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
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
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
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
          Bond and Debenture Posting List
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetId(e.target.value)}
            />
            <Box sx={{ marginLeft: "0px", mt: -0.5 }}>
              <DropdownWithIcon
                options={txnOptions}
                value={txnType}
                onChange={handleChangeTxnType}
              />
            </Box>
            <Box sx={{ marginLeft: "0px", mt: -0.5 }}>
              <DropdownWithIcon
                options={stateOptions}
                value={state}
                onChange={handleChangeState}
              />
            </Box>
            <Box sx={{ marginLeft: "0px", mt: -0.5 }}>
              <FormControl
                size="small"
                sx={{ margin: 0, padding: 0, maxHeight: "40px" }}
              >
                <Select
                  autoWidth
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: "250px",
                        maxWidth: "auto",
                        overflowY: "auto",
                      },
                    },
                  }}
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  value={broker}
                  onChange={handleChangeBrokerCode}
                  size="small"
                  IconComponent={() => null}
                  renderValue={(selected) => {
                    return (
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        <TuneIcon
                          sx={{ color: "#616161", cursor: "pointer" }}
                        />
                        {selected}
                      </Box>
                    );
                  }}
                  variant="outlined"
                  sx={{
                    mt: 1,
                    borderBlockColor: "white",
                    borderRadius: "24px",
                    backgroundColor: theme.palette.primary.light,
                    "& .MuiOutlinedInput-notchedOutline": {
                      border: "none",
                    },
                    "& .MuiOutlinedInput-input": {
                      ml: "6px",
                    },
                  }}
                >
                  {brokerOptions.map((option) => (
                    <MenuItem
                      sx={{ maxHeight: "40px" }}
                      key={option.value}
                      value={option.value}
                    >
                      {option.value === " " ? "Select Broker" : option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center" }}>
            <ExportButton
              baseURL={
                `/accounting/api/v1/bonds/transactions/list-pending?broker_code=${
                  broker === "Select Broker" ? "" : broker
                }` +
                `&search=${bondName}` +
                `&page=${pagination.pageIndex + 1}` +
                `&per_page=${pageSize}` +
                (txnType !== "all" ? `&txn_type=${txnType}` : "") +
                (state !== "all" ? `&bond_status=${state}` : "")
              }
              filename="Bond and Debenture Posting List.csv"
            />
          </Box>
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
        {selectedTransactions.length > 0 && displayData?.length > 0 && (
          <Box>
            <Box sx={{ mb: 0.5 }}>
              <Typography
                sx={{
                  mt: 1,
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
            <Box sx={{ mt: 2 }}>
              <RoundedButton
                title1="Approve"
                onClick1={handleSubmit(handlePostTransaction)}
                loading={PostingBondPending}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default BondAndDebenturePosting;

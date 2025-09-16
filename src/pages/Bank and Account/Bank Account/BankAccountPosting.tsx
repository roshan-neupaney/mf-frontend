import React, { useState, useCallback, useMemo, useEffect } from "react";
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
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "../../../components/Table/Posting Table/TableComponent";

import {
  useGetPendingBankAccontCreatedList,
  usePostApprovePendingBankAccount,
  usePostARejectPendingBankAccount,
} from "services/BankAccount/BankAccountServices";
import { isEmptyValue } from "utils/EmptyValue";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
}

interface BankAccount {
  id: number;
  bank_name: string;
  account_number: string;
  account_type: string;
  opening_balance: number;
  account_balance: number;
  subRows?: BankAccount[];
}

const BankAccountPosting = () => {
  const theme = useTheme();
  const { control, handleSubmit, register, setValue, reset, getValues } =
    useForm<FormData>({
      defaultValues: {
        remarks: "",
        id: "",
      },
    });

  const [id, setId] = useState<string>("");
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isNext, setIsNext] = useState<boolean>(false);
  const [isPrev, setIsPrev] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState<
    BankAccount[]
  >([]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: pendingBankAccountData, refetch } =
    useGetPendingBankAccontCreatedList(id, pagination.pageIndex + 1, pageSize);

  const { mutate: ApprovePendingBankAccount, isPending } =
    usePostApprovePendingBankAccount();

  const { mutate: RejectPendingBankAccount } =
    usePostARejectPendingBankAccount();

  const totalPageCount = Math.ceil(
    pendingBankAccountData?.count / pageSize || 1
  );

  useEffect(() => {
    if (pendingBankAccountData?.next === null) {
      setIsNext(true);
    } else {
      setIsNext(false);
    }
    if (pendingBankAccountData?.previous === null) {
      setIsPrev(true);
    } else {
      setIsPrev(false);
    }
  }, [pendingBankAccountData]);

  useEffect(() => {
    if (pendingBankAccountData) {
      setDisplayData(pendingBankAccountData?.results || []);
    }
    if (id) {
      setDisplayData(pendingBankAccountData?.results || []);
    }
  }, [id, pendingBankAccountData]);

  const handleApproveTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      bank_account_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    ApprovePendingBankAccount(payload, {
      onSuccess: () => {
        setSuccessMessage("Bank Account Creation Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
        setRemarks((prev) => {
          const newRemarks = { ...prev };
          delete newRemarks[row.original.id];
          return newRemarks;
        });
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Bank Account entry."
          );
        }
      },
    });
  };

  const handleRejectTransaction = (row: any) => {
    const remarkValue = remarks[row.original.id] || "";
    if (!remarkValue.trim()) {
      return;
    }
    const selectedIds = row.original.id;
    const payload = {
      bank_account_ids: [Number(selectedIds)],
      remarks: remarkValue,
    };

    RejectPendingBankAccount(payload, {
      onSuccess: () => {
        setSuccessMessage("Bank Account Creation Rejected Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
        setRemarks((prev) => {
          const newRemarks = { ...prev };
          delete newRemarks[row.original.id];
          return newRemarks;
        });
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Posting transactions.");
      },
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
      bank_account_ids: selectedIds,
      remarks: data.remarks,
    };

    ApprovePendingBankAccount(payload, {
      onSuccess: () => {
        setSuccessMessage("Bank Account Creation Approved Successfully.");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "Error occurred while Posting Bank Account entry."
          );
        }
      },
    });
  };

  const handleLoad = (data) => {
    setId(data.id || "");
  };

  const handleRemarkChange = (rowId: number, value: string) => {
    setRemarks((prev) => ({
      ...prev,
      [rowId]: value,
    }));
  };

  const handleRowSelect = (row: BankAccount) => {
    setSelectedTransactions((prev) => {
      const isSelected = prev.some((r) => r.id === row.id);
      if (isSelected) {
        return prev?.filter((r) => r.id !== row.id);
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

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
    }, 500),
    [setValue]
  );

  const handleReset = () => {
    reset();
    refetch();
    setId("");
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
        header: "Bank Name",
        accessorKey: "bank_name",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.bank_name || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Account Number",
        accessorKey: "account_number",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.account_number}
            </Typography>
          );
        },
      },
      {
        header: "Account Type",
        accessorKey: "account_type",
        cell: (data) => {
          const accountType = data.row.original.account_type;

          const displayType =
            accountType === 1 ? "FD" : accountType === 2 ? "CALL" : "CURRENT";

          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {displayType}
            </Typography>
          );
        },
      },
      {
        header: "Linked Account",
        accessorKey: "linked_account_number",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.linked_account_number || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Interest Interval",
        accessorKey: "interest_interval",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textTransform: "capitalize",
              }}
            >
              {data?.row?.original?.interest_interval?.replace("_", " ") ?? "-"}
            </Typography>
          );
        },
      },
      {
        header: "Interest Rate(%)",
        accessorKey: "interest_rate",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.interest_rate ?? "-"}
            </Typography>
          );
        },
      },
      // {
      //   header: "Opening Balance",
      //   accessorKey: "opening_balance",
      //   cell: (data) => {
      //     return (
      //       <Typography
      //         sx={{
      //           fontSize: "14px",
      //           fontWeight: 400,
      //           textAlign: "right",
      //           width: "80%",
      //         }}
      //       >
      //         {data.row.original.opening_balance ?? "-"}
      //       </Typography>
      //     );
      //   },
      // },
      {
        header: "Minimum Balance",
        accessorKey: "min_balance",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "right",
                width: "80%",
              }}
            >
              {data.row.original.min_balance ?? "-"}
            </Typography>
          );
        },
      },
      {
        header: "Entered By",
        accessorKey: "entered_by",
        cell: (data) => {
          const createdBy = data.row.original?.entered_by;
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textTransform: "capitalize",
              }}
            >
              {createdBy || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Effective Date",
        accessorKey: "effective_date",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original?.effective_date.split("T")[0]}
            </Typography>
          );
        },
      },
    ],
    [selectedTransactions, displayData]
  );

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 3 }}>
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
            Bank Accounts Posting List
          </Typography>
        </Box>
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
            gap: 0,
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            onClick={handleSubmit(handleLoad)}
          />

          <Box>
            <ExportButton
              baseURL={`/accounting/api/v1/banks/accounts/list-pending?search=${id}&page=${
                pagination.pageIndex + 1
              }&per_page=${pageSize}`}
              filename="BankAccountPosting.csv"
            />
          </Box>
        </Box>

        <Box
          sx={{}}
        >
          {pendingBankAccountData?.results?.length > 0 ? (
            <TableComponent
              data={pendingBankAccountData?.results ?? []}
              columns={columns}
              renderExpandedRow={renderExpandedRow}
              setSelectedRows={handleRowSelect}
              pagination={pagination}
              setPagination={setPagination}
              next={isNext}
              prev={isPrev}
              pageCount={totalPageCount} 
              setPageSize={setPageSize}
            />
          ) : (
            <Box sx={{ textAlign: "center", mt: 8 }}>
              <Empty description="No Data Available" />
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
           
            <Box sx={{ mt: 0, mb: 1 }}>
              <TypographyLabel title="Remarks" />
              <Controller
                name="remarks"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    sx={{ width: "200px", mt: 0 }}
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
    </>
  );
};

export default BankAccountPosting;

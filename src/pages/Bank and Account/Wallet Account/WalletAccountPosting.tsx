import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Empty } from "antd";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";

import {
  IndeterminateCheckbox,
  PostingTable,
} from "components/Table/PostingTable";
import debounce from "utils/Debounce";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import { WalletAccountTableData } from "constants/Bank Account/WalletAccountTableHeader";

import {
  useGetPendingWalletList,
  usePostApproveWallet,
  usePostRejectWallet,
} from "services/BankAccount/WalletAccountServices";

const WalletAccountPosting = () => {
  const theme = useTheme();
  const { register, setValue } = useForm({
    defaultValues: {
      id: "",
    },
  });

  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isNext, setIsNext] = useState<boolean>(false);
  const [isPrev, setIsPrev] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [selectedTransactions, setSelectedTransactions] = useState<
    WalletAccountTableData[]
  >([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { mutate: rejectPendingWallet, isPending: approvePending } =
    usePostRejectWallet();
  const { mutate: approvePendingWallet } = usePostApproveWallet();
  const { data: pendingwalletList } = useGetPendingWalletList(
    searchValue,
    pagination.pageIndex + 1,
    pageSize
  );

  const totalPageCount: number = Math.ceil(pendingwalletList?.count / pageSize);

  useEffect(() => {
    setDisplayData(pendingwalletList?.results ?? []);
    if (pendingwalletList?.next === null) {
      setIsNext(true);
    } else {
      setIsNext(false);
    }
    if (pendingwalletList?.prev === null) {
      setIsPrev(true);
    } else {
      setIsPrev(false);
    }
  }, [pendingwalletList]);

  const handleApproveTransaction = () => {
    const payload = {
      pending_ids: selectedTransactions?.map((item) => item.id),
    };
    approvePendingWallet(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSelectedTransactions([]);
        setSuccessMessage("Wallet account approved successfully.");
      },
      onError: (error: any) => {
        if (isAxiosError(error) && error.response) {
          setErrorbarOpen(true);
          setErrorMessage(
            error.response.data.detail
              ? error.response.data.detail
              : error.response.data.details
              ? error.response.data.details
              : "An error occured while approving wallet account."
          );
        } else {
          setErrorbarOpen(true);
          setErrorMessage("An error occured while approving wallet account.");
        }
      },
    });
  };

  const handleRejectTransaction = () => {
    const payload = {
      pending_ids: selectedTransactions?.map((item) => item.id),
    };
    rejectPendingWallet(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSelectedTransactions([]);
        setSuccessMessage("Wallet account rejected successfully.");
      },
      onError: (error: any) => {
        if (isAxiosError(error) && error.response) {
          setErrorbarOpen(true);
          setErrorMessage(
            error.response.data.detail
              ? error.response.data.detail
              : error.response.data.details
              ? error.response.data.details
              : "An error occured while approving wallet account."
          );
        } else {
          setErrorbarOpen(true);
          setErrorMessage("An error occured while approving wallet account.");
        }
      },
    });
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchValue(value);
    }, 500),
    [setValue]
  );

  console.log("object", selectedTransactions);

  const columns = useMemo(
    () => [
      {
        accessorKey: "select",
        header: ({ table }) => (
          <IndeterminateCheckbox
            {...{
              checked:
                displayData.length > 0 &&
                selectedTransactions.length === displayData.length,
              indeterminate:
                selectedTransactions.length > 0 &&
                selectedTransactions.length < displayData.length,
              onChange: table.getToggleAllPageRowsSelectedHandler(),
            }}
          />
        ),
        cell: ({ row }) => (
          <IndeterminateCheckbox
            {...{
              checked: row.getIsSelected(),
              indeterminate: row.getIsSomeSelected(),
              onChange: row.getToggleSelectedHandler(),
            }}
          />
        ),
      },
      {
        header: "Vendor",
        accessorKey: "payment_method",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.payment_method || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Merchant ID",
        accessorKey: "merchant_id",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.merchant_id || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Account Number",
        accessorKey: "wallet_number",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.original.wallet_number}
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
    <React.Fragment>
      <SuccessBar
        message={successMessage}
        snackbarOpen={snackbarOpen}
        setSnackbarOpen={setSnackbarOpen}
      />
      <ErrorBar
        message={errorMessage}
        snackbarOpen={errorbarOpen}
        setSnackbarOpen={setErrorbarOpen}
      />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 2 }}>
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
            Wallet Accounts Posting List
          </Typography>
        </Box>

        <Box
          component="form"
          //   onSubmit={handleSubmit(handleLoad)}
          sx={{
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            // onClick={handleSubmit(handleLoad)}
          />
        </Box>
        <Box
          sx={{
            overflowX: "hidden",
          }}
        >
          <Box>
            {displayData?.length > 0 ? (
              <PostingTable
                next={isNext}
                prev={isPrev}
                columns={columns}
                data={displayData}
                pagination={pagination}
                setPageSize={setPageSize}
                pageCount={totalPageCount}
                setPagination={setPagination}
                setSelectedRows={setSelectedTransactions}
              />
            ) : (
              <Box sx={{ textAlign: "center", mt: 8 }}>
                <Empty description="No Data Available" />
              </Box>
            )}
          </Box>

          {selectedTransactions.length > 0 && (
            <Box>
              <Box sx={{ mt: 1 }}>
                <RoundedButton
                  title1="Approve Entries"
                  title2="Reject Entries"
                  onClick1={handleApproveTransaction}
                  onClick2={handleRejectTransaction}
                  loading={approvePending}
                />
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </React.Fragment>
  );
};

export default WalletAccountPosting;

import React, { useState, useCallback, useMemo, useEffect } from "react";
import axios from "axios";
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
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import TableComponent, {
  IndeterminateCheckbox,
} from "components/Table/Posting Table/TableComponent";
import { UnlistedShareData } from "constants/TransferStock/TransferStockTableHeader";

import {
  useGetPendingBDTransferList,
  usePostUnlistedBDTransferApprove,
  usePostUnlistedBDTransferReject,
} from "services/BondAndDebenture/TransferBDServices";
import { BDPostingTableHeader } from "constants/DebentureBond/TransferUnlistedBDTableHeader";
import { PostingTable } from "components/Table/PostingTable";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

const BondAndDebentureTransaferPosting = () => {
  const theme = useTheme();
  const { control, handleSubmit, register, setValue, reset } =
    useForm<FormData>({
      defaultValues: {
        remarks: "",
        id: "",
        startDate: dayjs(),
        endDate: dayjs(),
      },
    });

  const [prev, setPrev] = useState<boolean>(false);
  const [next, setNext] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchValue, setSearchValue] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [remarks, setRemarks] = useState<{ [key: string]: string }>({});
  const [selectedTransactions, setSelectedTransactions] = useState([]);

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: unlistedPendingBDData, refetch } = useGetPendingBDTransferList(
    searchValue,
    pagination.pageIndex + 1,
    pageSize
  );

  const { mutate: PostingApprove, isPending: PostingPending } =
    usePostUnlistedBDTransferApprove();

  const { mutate: PostingReject } = usePostUnlistedBDTransferReject();

  const totalPageCount = Math.ceil(unlistedPendingBDData?.count / pageSize);

  useEffect(() => {
    setDisplayData(unlistedPendingBDData?.results ?? []);
    if (unlistedPendingBDData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (unlistedPendingBDData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [unlistedPendingBDData]);

  const handlePostTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }
    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      unlisted_bond_ids: selectedIds,
      remarks: data.remarks,
    };
    PostingApprove(payload, {
      onSuccess: () => {
        setSuccessMessage(
          "Bond and Debenture have been transferred to Listed successfully."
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
              : "Error occurred while Bond and Debenture Transfer Posting to Listed."
          );
        }
        setErrorbarOpen(true);
      },
    });
  };

  const handleRejectTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }
    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      unlisted_bond_ids: selectedIds,
      remarks: data.remarks,
    };

    PostingReject(payload, {
      onSuccess: () => {
        setSuccessMessage(
          `Bond and Debenture Transfer Posting has been rejected successfully.`
        );
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage(
          "Error occurred while Bond and Debenture Transfer Posting Reject."
        );
      },
    });
  };

  const handleLoad = (data) => {
    setSearchValue(data.id);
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

  const handleReset = () => {
    setSearchValue("");
    reset();
    refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchValue(value);
    }, 500),
    [setValue]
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
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            width: "100%",
            gap: 2,
            display: "flex",
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            onClick={handleSubmit(handleLoad)}
          />
          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>
        <Box
          sx={{
            mt: 2,
          }}
        >
          <HeaderDesc title="Posting Table" />

          {displayData.length === 0 ? (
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
            <PostingTable
              next={next}
              prev={prev}
              data={displayData}
              pagination={pagination}
              setPageSize={setPageSize}
              pageCount={totalPageCount}
              setPagination={setPagination}
              columns={BDPostingTableHeader}
              setSelectedRows={setSelectedTransactions}
            />
          )}
        </Box>
        {selectedTransactions.length > 0 && (
          <Box>
            <Box sx={{ width: "50px", mb: 1 }}>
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
                    sx={{ width: "200px", mt: 0.5 }}
                    multiline
                    minRows={3}
                    placeholder="Entries Approved!"
                  />
                )}
              />
            </Box>
            <Box sx={{ mt: 1 }}>
              <RoundedButton
                title1="Approve"
                title2="Reject"
                onClick1={handleSubmit(handlePostTransaction)}
                onClick2={handleSubmit(handleRejectTransaction)}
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

export default BondAndDebentureTransaferPosting;

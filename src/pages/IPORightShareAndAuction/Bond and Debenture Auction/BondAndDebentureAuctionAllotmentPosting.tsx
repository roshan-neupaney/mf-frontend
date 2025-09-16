import React, { useState, useCallback, useEffect } from "react";
import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, TextField, Typography, useTheme } from "@mui/material";
import { Empty } from "antd";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DateField from "components/DateFilter/DateField";
import { PostingTable } from "components/Table/PostingTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import {
  useRejectPendingBDAuctionAllotment,
  useApprovePendingBDAuctionAllotment,
  useGetBDAuctionPendingAllotmentList,
} from "services/BondAndDebenture/BondDebentureAuctionServices";
import { BDAllotmentPendingTableHeaders } from "constants/BondDebentureIPOAuction/BondDebentureIPOTableHeaders";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

const BondAndDebentureAuctionAllotmentPosting = () => {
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

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: pendingAuctionList, refetch } =
    useGetBDAuctionPendingAllotmentList(
      pagination.pageIndex + 1,
      pageSize,
      searchData?.from_date,
      searchData?.to_date,
      searchFilter
    );
  const { mutate: ApprovePendingAuction, isPending: PendingAuction } =
    useApprovePendingBDAuctionAllotment();
  const { mutate: RejectPendingAuction } = useRejectPendingBDAuctionAllotment();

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

  const handleRejectTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }
    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      auction_ids: selectedIds,
      remarks: data.remarks,
    };

    RejectPendingAuction(payload, {
      onSuccess: () => {
        setSuccessMessage(`Auction allotment Rejected Successfully.`);
        setSnackbarOpen(true);
        setSelectedTransactions([]);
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
              : "Error occurred while Posting transactions."
          );
        } else {
          setErrorbarOpen(true);
          setErrorMessage("Error occurred while Posting transactions.");
        }
      },
    });
  };

  const handleLoad = (data) => {
    setSearchFilter(data.id || "");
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
    setSearchFilter("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    reset();
    refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchFilter(value);
    }, 500),
    [setValue]
  );

  return (
    <React.Fragment>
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

      <Box
        component="form"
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
            Search Filters
          </Typography>
        </Box>
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            width: "100%",
            display: "flex",
            gap: 2,
            marginTop: 1,
            mb: 0,
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            onClick={handleSubmit(handleLoad)}
          />
          <Box sx={{ mt: -2 }}>
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
            />
          </Box>
          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        <Box>
          {displayData?.length > 0 ? (
            <PostingTable
              next={next}
              prev={prev}
              data={displayData}
              pageCount={totalPages}
              pagination={pagination}
              setPageSize={setPageSize}
              setPagination={setPagination}
              columns={BDAllotmentPendingTableHeaders}
              setSelectedRows={setSelectedTransactions}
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
                loading={PendingAuction}
              />
            </Box>
          </Box>
        )}
      </Box>
    </React.Fragment>
  );
};

export default BondAndDebentureAuctionAllotmentPosting;

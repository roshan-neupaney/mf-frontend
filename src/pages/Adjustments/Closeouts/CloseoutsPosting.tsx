import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, TextField, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import { PostingTable } from "components/Table/PostingTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { CloseoutsListTable } from "constants/Closeouts/CloseoutsTableHeader";
import { PendingCloseoutTableHeader } from "constants/AdjustmentTables/CloseoutTableHeaders";

import {
  usePostRejectCloseout,
  usePostApproveCloseoutList,
  useGetAllPendingCloseoutList,
} from "services/Adjustments/CloseoutsServices";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  interest_type: string;
  startDate: object;
  endDate: object;
}

interface BonusFractionsData extends CloseoutsListTable {
  subRows?: CloseoutsListTable[];
}

const CloseoutsPosting = () => {
  const theme = useTheme();
  const { control, handleSubmit, setValue, register, reset } =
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
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchValue, setSearchValue] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState<BonusFractionsData[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<
    BonusFractionsData[]
  >([]);

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: postingList, refetch } = useGetAllPendingCloseoutList(
    searchValue,
    pageSize,
    pagination.pageIndex + 1,
    searchData.from_date,
    searchData.to_date
  );

  const { mutate: RejectPendingBonusFractions } = usePostRejectCloseout();
  const { mutate: BonusFractionsApprove, isPending: isCloseoutPending } =
    usePostApproveCloseoutList();

  const totalPageCount = Math.ceil(postingList?.count / pageSize);

  useEffect(() => {
    setDisplayData(postingList?.results ?? []);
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

  const handleRejectTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }
    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      pending_ids: selectedIds,
      remarks: data.remarks,
    };

    RejectPendingBonusFractions(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSuccessMessage("Bonus Fractions Rejected Successfully.");

        setSelectedTransactions([]);
      },
      onError: () => {
        setErrorbarOpen(true);
        setErrorMessage("Error occurred while Rejecting Bonus Fractions.");
      },
    });
  };

  const handlePostTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }
    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      pending_ids: selectedIds,
      remarks: data.remarks,
    };

    BonusFractionsApprove(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSuccessMessage("Bonus Fractions Approved.");

        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          const errorData = error.response.data;
          setErrorMessage(
            errorData?.details
              ? errorData.details
              : "Error occurred while Posting transactions."
          );
        }
      },
    });
  };

  const handleReset = () => {
    setSearchValue("");
    setSearchData(null);
    setSearchData({
      from_date: "",
      to_date: "",
    });
    reset();
    refetch();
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
    } else {
      setErrorMessage("Both start and end dates must be selected.");
      setErrorbarOpen(true);
    }
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchValue(value);
    }, 500),
    [setValue]
  );
  return (
    <>
      <SuccessBar
        snackbarOpen={snackbarOpen}
        message={successMessage}
        setSnackbarOpen={setSnackbarOpen}
      />

      <ErrorBar
        setSnackbarOpen={setErrorbarOpen}
        snackbarOpen={errorbarOpen}
        message={errorMessage}
      />

      <Box>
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
            gap: 3,
            marginTop: 1,
            ml: -1,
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

        <Box sx={{ mt: 2 }}>
          {displayData?.length > 0 ? (
            <PostingTable
              next={next}
              prev={prev}
              data={displayData}
              pagination={pagination}
              setPageSize={setPageSize}
              pageCount={totalPageCount}
              setPagination={setPagination}
              columns={PendingCloseoutTableHeader}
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
            <Box sx={{ width: "50px", mt: 2 }}>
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
                loading={isCloseoutPending}
              />
            </Box>
          </Box>
        )}
      </Box>
    </>
  );
};

export default CloseoutsPosting;

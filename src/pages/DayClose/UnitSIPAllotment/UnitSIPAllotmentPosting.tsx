import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, Button, Typography, useTheme } from "@mui/material";

import DateFormatter from "utils/DateFormatter";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DateField from "components/DateFilter/DateField";
import { PostingTable } from "components/Table/PostingTable";

import {
  usePostUnitSIPAllotmentAccept,
  usePostUnitSIPAllotmentReject,
  useGetUnitSIPAllotmentPostingData,
} from "services/GeneralParameters/UnitSIPAllotmentServices";

import {
  UnitSIPAllotmentTypes,
  UnitSIPAllotmentPendingTable,
} from "constants/DayCloseTable/UnitSIPAllotmentTableHeader";

const UnitSIPAllotmentPosting = () => {
  const theme = useTheme();

  const { control, handleSubmit } = useForm<any>({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [pageSize, setPageSize] = useState<number>(10);
  const [isNext, setIsNext] = useState<boolean>(false);
  const [isPrev, setIsPrev] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [tableData, setTableData] = useState<UnitSIPAllotmentTypes[]>([]);
  const [selectedTransactions, setSelectedTransactions] = useState<any[]>([]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: pendingUnitSIPAllotmentData } =
    useGetUnitSIPAllotmentPostingData(
      pagination.pageIndex + 1,
      pageSize,
      searchData.from_date,
      searchData.to_date
    );
  const { mutate: approveRejectUnitSIPAllotment, isPending } =
    usePostUnitSIPAllotmentAccept();

  const { mutate: rejectUnitSIPAllotment, isPending: isRejectPending } =
    usePostUnitSIPAllotmentReject();

  const totalPageCount = Math.ceil(
    pendingUnitSIPAllotmentData?.count / pageSize || 1
  );

  useEffect(() => {
    if (pendingUnitSIPAllotmentData) {
      setTableData(pendingUnitSIPAllotmentData?.results ?? []);
      if (pendingUnitSIPAllotmentData?.next === null) {
        setIsNext(true);
      } else {
        setIsNext(false);
      }
      if (pendingUnitSIPAllotmentData?.previous === null) {
        setIsPrev(true);
      } else {
        setIsPrev(false);
      }
    }
  }, [pendingUnitSIPAllotmentData]);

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
        setPagination({ pageIndex: 0, pageSize: 10 });
        setSelectedTransactions([]);
      }
    } else {
      setSearchData({
        from_date: dayjs().format("YYYY-MM-DD"),
        to_date: dayjs().format("YYYY-MM-DD"),
      });
    }
  };

  const handleApproveData = () => {
    const payload = {
      pending_ids: selectedTransactions.map((items) => items.id),
    };

    approveRejectUnitSIPAllotment(payload, {
      onSuccess: () => {
        setSuccessMessage("Admin Allotment Approved Successfully");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        if (isAxiosError(error) && error.response) {
          const errorLog = error.response.data;
          setErrorMessage(
            errorLog.details
              ? errorLog.details
              : "An error occured while creating Auto Book entry."
          );
        }
        setErrorbarOpen(true);
      },
    });
  };

  const handleRejectData = () => {
    const payload = {
      pending_ids: selectedTransactions.map((items) => items.id),
    };

    rejectUnitSIPAllotment(payload, {
      onSuccess: () => {
        setSuccessMessage("Admin Allotment Rejected Successfully");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error: any) => {
        if (isAxiosError(error) && error.response) {
          const errorLog = error.response.data;
          setErrorMessage(
            errorLog.details
              ? errorLog.details
              : "An error occured while rejecting Admin Allotment."
          );
        }
        setErrorbarOpen(true);
      },
    });
  };

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
  };

  return (
    <React.Fragment>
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
        }}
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
            Admin Allotment Posting List
          </Typography>
        </Box>
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: 3,
          }}
        >
          <DateField
            control={control}
            dateLabel1="Date (From)"
            dateLabel2="Date (To)"
            maxDateValue={dayjs()}
          />

          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        <Box>
          {tableData?.length > 0 ? (
            <PostingTable
              columns={UnitSIPAllotmentPendingTable ?? []}
              next={isNext}
              data={tableData ?? []}
              prev={isPrev}
              pagination={pagination}
              setPageSize={setPageSize}
              pageCount={totalPageCount}
              setPagination={setPagination}
              setSelectedRows={setSelectedTransactions}
            />
          ) : (
            <Box sx={{ textAlign: "center", mt: 8 }}>
              <Empty description="No Data Available" />
              <Button
                onClick={handleReset}
                sx={{
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reset Filters
              </Button>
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

            <Box sx={{ mt: 1 }}>
              <RoundedButton
                title1="Approve"
                title2="Reject"
                loading={isPending || isRejectPending}
                onClick1={handleApproveData}
                onClick2={handleRejectData}
              />
            </Box>
          </Box>
        )}
      </Box>
    </React.Fragment>
  );
};

export default UnitSIPAllotmentPosting;

import React, { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  Button,
  MenuItem,
  Typography,
  useTheme,
  Select,
  SelectChangeEvent,
} from "@mui/material";

import DateFormatter from "utils/DateFormatter";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import DateField from "components/DateFilter/DateField";
import { PostingTable } from "components/Table/PostingTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import {
  AutoBookingPendingResponse,
  AutoBookingPendingAnnualTable,
  AutoBookingPendingInterestTable,
  AutoBookingPendingAmortizationTable,
} from "constants/DayCloseTable/AutoBookingTableHeader";
import { AutoBookType } from "constants/DayCloseTable/AutoBookType";

import {
  useGetAutoBookPendingData,
  usePostAutoBookApproveReject,
} from "services/GeneralParameters/AutoBookingParametersServices";

const AutoBookingPosting = () => {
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
  const [autoBookType, setAutoBookType] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [tableData, setTableData] = useState<AutoBookingPendingResponse[]>([]);

  const [selectedTransactions, setSelectedTransactions] = useState<
    AutoBookingPendingResponse[]
  >([]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: pendingAutoBookData } = useGetAutoBookPendingData(
    pagination.pageIndex + 1,
    pageSize,
    searchData.from_date,
    searchData.to_date,
    autoBookType
  );
  const { mutate: approveRejectAutoBook, isPending } =
    usePostAutoBookApproveReject();

  const autoBookStateValue =
    pendingAutoBookData &&
    pendingAutoBookData?.results[0]?.annual_operating_fee_calculated
      ? "annual_operating_fee_calculated"
      : pendingAutoBookData?.results[0]?.interest_collected
      ? "interest_collected"
      : pendingAutoBookData?.results[0]?.bond_debentures_amortized
      ? "bond_debentures_amortized"
      : "annual_operating_fee_calculated";

  const totalPageCount = Math.ceil(pendingAutoBookData?.count / pageSize || 1);

  useEffect(() => {
    setTableData(pendingAutoBookData?.results);
    if (pendingAutoBookData?.next === null) {
      setIsNext(true);
    } else {
      setIsNext(false);
    }
    if (pendingAutoBookData?.previous === null) {
      setIsPrev(true);
    } else {
      setIsPrev(false);
    }
  }, [pendingAutoBookData]);

  const handleAutoBookChange = (event: SelectChangeEvent) => {
    setAutoBookType(event.target.value);
    setSelectedTransactions([]);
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

  const handleApproveRejectData = (remark: string) => {
    const payload = {
      action: remark,
      pending_ids: selectedTransactions.map((items) => items.id),
    };

    approveRejectAutoBook(payload, {
      onSuccess: () => {
        setSuccessMessage(`Pending Auto Book entry ${remark} successfully.`);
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

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
  };

  const tableColumns = useMemo(() => {
    switch (autoBookType || autoBookStateValue) {
      case "annual_operating_fee_calculated":
        return AutoBookingPendingAnnualTable;

      case "interest_collected":
        return AutoBookingPendingInterestTable;

      case "bond_debentures_amortized":
        return AutoBookingPendingAmortizationTable;

      default:
        return AutoBookingPendingAnnualTable;
    }
  }, [autoBookType, autoBookStateValue]);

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
            Pending Auto Book List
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
          <Box>
            <TypographyLabel title={"Select Auto Book"} />
            <Select
              value={autoBookType}
              onChange={handleAutoBookChange}
              sx={{ minWidth: "245px" }}
              size="small"
              displayEmpty
              renderValue={(selected) => {
                if (!selected) {
                  return <em>Select Autobook Type</em>;
                } else {
                  const selectedItem = AutoBookType.find(
                    (item) => item.value === selected
                  );
                  return selectedItem?.label || selected;
                }
              }}
            >
              {AutoBookType.map((item, index) => (
                <MenuItem key={index} value={item.value}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </Box>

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
              next={isNext}
              prev={isPrev}
              data={tableData ?? []}
              columns={tableColumns}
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
                loading={isPending}
                onClick1={() => handleApproveRejectData("APPROVE")}
                onClick2={() => handleApproveRejectData("REJECT")}
              />
            </Box>
          </Box>
        )}
      </Box>
    </React.Fragment>
  );
};

export default AutoBookingPosting;

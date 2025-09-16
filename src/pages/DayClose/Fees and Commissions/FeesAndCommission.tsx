import React, { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { Empty } from "antd";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import FeesSummaryModal from "./FessAndCommissionModal";
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import { FeesAndCommissionTableList } from "constants/FeesAndCommission/FeesAndCommissionHeader";

import {
  useGetFeesDateRange,
  useFessAndCommissionData,
  useFeesAndCommissionCreate,
  useFeesAndCommissionConfirm,
} from "services/FeesAndCommissionServices/FeesAndCommissionServices";

const schema = yup
  .object()
  .shape({
    id: yup.number(),
    startDate: yup.object().required(),
    endDate: yup.object().required(),
  })
  .required();

const FeesAndCommission = () => {
  const theme = useTheme();
  const { control, handleSubmit, setValue, reset } = useForm({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [id, setId] = useState<string>("");
  const [open, setOpen] = useState<boolean>(false);
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    mutate: FeesAndCommissionCreate,
    isPending: FeeCommissionCreatePending,
    data: feesAndCommissionCreatedData,
  } = useFeesAndCommissionCreate();

  const { data: feesDateRange } = useGetFeesDateRange();
  const { mutate: FeesAndCommissionConfirm } = useFeesAndCommissionConfirm();
  const { data: FeesAndCommissionData, refetch } = useFessAndCommissionData(
    pagination.pageIndex + 1,
    searchData.from_date,
    searchData.to_date,
    id,
    pageSize
  );

  const lastFeesCalculatedDate: string = DateFormatterDays.format(
    feesDateRange && feesDateRange?.responseData?.last_fee_calc_till
  );

  const totalPageCount = Math.ceil(
    FeesAndCommissionData?.meta?.count / pageSize
  );

  useEffect(() => {
    if (FeesAndCommissionData?.meta?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (FeesAndCommissionData?.meta?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [FeesAndCommissionData]);

  const onSubmitCalculate = (data) => {
    const formattedFromDate = DateFormatter.format(
      data.startDate.toISOString()
    );
    const formattedToDate = DateFormatter.format(data.endDate.toISOString());

    const payload = {
      fee_from: formattedFromDate,
      fee_till: formattedToDate,
    };

    FeesAndCommissionCreate(payload, {
      onSuccess: () => {
        setOpen(true);
        refetch();
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMessage(error.response.data.details[0]);
        }
        setErrorbarOpen(true);
      },
    });
  };

  const onSubmitConfirm = () => {
    const feesData = feesAndCommissionCreatedData?.responseData;
    const payload = {
      calculation_id: feesData.id,
    };

    FeesAndCommissionConfirm(payload, {
      onSuccess: () => {
        setSuccessMessage("Fees And Commission Calculated Successfully.");
        setSnackbarOpen(true);
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMessage(error.response.data.details[0]);
        }
        setErrorbarOpen(true);
      },
    });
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

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
    reset();
    refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
    }, 500),
    [setValue]
  );

  const handleConfirm = () => {
    setOpen(false);
    handleSubmit(onSubmitConfirm)();
  };

  return (
    <React.Fragment>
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
            Calculation Details
          </Typography>
        </Box>
        <Box sx={{ width: "100%", display: "flex", gap: 3, my: 2 }}>
          <Box sx={{ mt: -2.5 }}>
            <Typography
              sx={{
                fontSize: "12px",
                fontWeight: "bold",
                color: theme.palette.secondary.darkColor,
                mb: 1,
              }}
            >
              Closing Date Range
            </Typography>
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
              isMinDate={true}
              minDateValue={lastFeesCalculatedDate}
            />
          </Box>
        </Box>
        <>
          <Box sx={{ mt: -2 }}>
            <RoundedButton
              title1="Calculate"
              loading={FeeCommissionCreatePending}
              onClick1={handleSubmit(onSubmitCalculate)}
            />
          </Box>

          <FeesSummaryModal
            open={open}
            onClose={() => setOpen(false)}
            onConfirm={handleConfirm}
            data={feesAndCommissionCreatedData?.responseData}
          />
        </>

        <Box>
          <Box sx={{ my: 2 }}>
            <HeaderDesc title="Fees and Commission Entries" />
          </Box>

          <Box
            sx={{
              width: "100%",
              display: "flex",
              gap: 3,
            }}
          >
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetId(e.target.value)}
              onClick={handleSubmit(handleLoad)}
            />
          </Box>
        </Box>

        <Box>
          {(FeesAndCommissionData?.responseData || []).length === 0 ? (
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
          ) : (
            <Box>
              <ReceiptTable
                columns={FeesAndCommissionTableList}
                data={FeesAndCommissionData?.responseData}
                pagination={pagination}
                setPagination={setPagination}
                next={next}
                prev={prev}
                pageCount={totalPageCount}
                setPageSize={setPageSize}
              />
            </Box>
          )}
        </Box>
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
    </React.Fragment>
  );
};

export default FeesAndCommission;

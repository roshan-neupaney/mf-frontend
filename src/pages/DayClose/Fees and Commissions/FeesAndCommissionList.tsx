import { useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";
import { Empty } from "antd";
import DateFormatter from "utils/DateFormatter";
import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";
import { useFessAndCommissionDataApproved } from "services/FeesAndCommissionServices/FeesAndCommissionServices";
import { FeesAndCommissionListTableList } from "constants/FeesAndCommission/FeesAndCommissionListTableHeader";

const schema = yup
  .object()
  .shape({
    id: yup.number(),
    startDate: yup.object().required(),
    endDate: yup.object().required(),
  })
  .required();

const FeesAndCommissionList = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit, reset } = useForm({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: FeesAndCommissionData, refetch } =
    useFessAndCommissionDataApproved(
      pagination.pageIndex + 1,
      searchData.from_date ? searchData.from_date : FYStartDate,
      searchData.to_date,
      pageSize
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

  return (
    <>
      <ErrorBar
        snackbarOpen={errorbarOpen}
        setSnackbarOpen={setErrorbarOpen}
        message={errorMessage}
      />
      <Box component="form" onSubmit={handleSubmit(handleLoad)}>
        <Box sx={{ width: "50px", mb: 4 }}>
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
            Approved Fees and Commission List
          </Typography>
        </Box>

        <Box sx={{ width: "100%", display: "flex", gap: 3, my: 2 }}>
          <Box sx={{ mt: -2.5 }}>
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
              maxDateValue={dayjs()}
            />
          </Box>

          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        {(FeesAndCommissionData?.responseData || [])?.length === 0 ? (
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
          <Box
            sx={{
              mt: 3,
            }}
          >
            <ReceiptTable
              columns={FeesAndCommissionListTableList}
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
    </>
  );
};

export default FeesAndCommissionList;

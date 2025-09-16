import { useEffect, useState, useCallback } from "react";
import * as yup from "yup";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";

import { Empty } from "antd";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import ReceiptTable from "components/Table/TanstackTable";
import { BankListTableEntryHeader } from "constants/BankTableData/BankTable";
import { useGetBankListDate } from "services/Bank and Branches/BankAndBranchesServices";
import ExportButton from "components/Button/ExportButton";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    id: yup.number(),
  })
  .required();

export default function BankList() {
  const theme = useTheme();
  const { handleSubmit, register, reset, setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const [id, setId] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [loadClicked, setLoadClicked] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState({
    from_date: "",
    to_date: "",
  });

  const {
    data: bankListDataByDate,
    isSuccess: bankListByDateSuccess,
    // refetch: refetchBankList,
  } = useGetBankListDate(
    searchData?.from_date,
    searchData?.to_date,
    pagination.pageIndex + 1,
    id,
    pageSize
  );

  const totalPageCount = Math.ceil(
    bankListDataByDate?.responseData?.count / pageSize
  );

  const handleLoad = (data) => {
    setId(data.id || "");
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
      setLoadClicked(true);
    } else {
      setErrorMsgs("Both start and end dates must be selected.");
      setSnackbarErrorOpen(true);
    }
  };

  useEffect(() => {
    if (bankListDataByDate?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (bankListDataByDate?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [bankListDataByDate, bankListByDateSuccess]);

  useEffect(() => {
    if (id) {
      setDisplayData(
        bankListDataByDate ? bankListDataByDate?.responseData?.results : []
      );
    } else {
      setDisplayData(bankListDataByDate?.responseData?.results || []);
    }
  }, [bankListDataByDate, id]);

  useEffect(() => {
    // refetchBankList();
    if (bankListByDateSuccess && loadClicked) {
      setDisplayData(bankListDataByDate?.responseData?.results ?? []);

      if (
        !bankListDataByDate?.responseData?.results ||
        bankListDataByDate?.responseData?.results.length === 0
      ) {
        setErrorMsgs("There is no Unit List Available for the given Date.");
        setSnackbarErrorOpen(true);
      }
    }
  }, [
    bankListByDateSuccess,
    loadClicked,
    bankListDataByDate,
    searchData,
    // refetchBankList,
  ]);

  const handleReset = () => {
    setId("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setDisplayData(bankListDataByDate?.responseData || []);
    reset();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setValue("id", value);
    }, 500),
    [setValue]
  );

  return (
    <>
      {snackbarErrorOpen && (
        <ErrorBar
          snackbarOpen={snackbarErrorOpen}
          setSnackbarOpen={setSnackbarErrorOpen}
          message={errorMsgs}
        />
      )}
      <Box component="form" onSubmit={handleSubmit(handleLoad)}>
        <Box sx={{ width: "50px" }}>
          <Typography
            sx={{
              my: 2,
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            List of Banks
          </Typography>
        </Box>

         <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            gap: 2,
            mt: 2,
            // maxWidth: "1950px",
            // width: { md: "110%", lg: "155%", xl: "155%" },
          }}
        >
        <SearchText
          title="Search"
          {...register("id")}
          onChange={(e) => debouncedSetId(e.target.value)}
          onClick={handleSubmit(handleLoad)}
        />
        <ExportButton
          baseURL={`/accounting/api/v1/parameters/bank-details/?start_date=${searchData.from_date}&end_date=${searchData.to_date}&page=${pagination.pageIndex + 1}&search=${id}&per_page=${pageSize}`}
          filename="BankList.csv"
        />
        </Box>

      </Box>

      <Box>
        {displayData?.length > 0 ? (
          <Box
            sx={{
              mt: 1,
              // maxWidth: "1500px",
              // width: { md: "110%", lg: "120%", xl: "130%" },
            }}
          >
            <ReceiptTable
              columns={BankListTableEntryHeader}
              data={displayData}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
            />
          </Box>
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
    </>
  );
}

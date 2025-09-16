import React, { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import { IPOData } from "constants/Ipo/IpoTable";
import SearchText from "components/Button/Search";
import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ExportButton from "components/Button/ExportButton";
import ReceiptTable from "components/Table/TanstackTable";
import { IPOFPOAllotedTableHeaders } from "constants/Ipo/IPOFPOAllotedListTableHeader";

import { useGetIPOListDate } from "services/ipo/ipoServices";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    id: yup.number(),
  })
  .required();

const IPOFPORightAllotedList = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit, setValue, reset } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const [id, setId] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [displayData, setDisplayData] = useState<IPOData[]>([]);
  const [loadClicked, setLoadClicked] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: ipoDataByDate, isSuccess: ipoDataByDateSuccess } =
    useGetIPOListDate(
      searchData.from_date ? searchData.from_date : FYStartDate,
      searchData?.to_date,
      id,
      pagination.pageIndex + 1,
      pageSize
    );

  const totalPages = Math.ceil(ipoDataByDate?.count / pageSize);

  const handleLoad = (data) => {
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
        setPagination({
          pageIndex: 0,
          pageSize: 10,
        });
      }
      setLoadClicked(true);
    }
  };

  useEffect(() => {
    if (ipoDataByDateSuccess && loadClicked) {
      setDisplayData(ipoDataByDate?.results ?? []);

      if (!ipoDataByDate?.results || ipoDataByDate?.results.length === 0) {
        setErrorMsgs("There is no Data Available for the given Date.");
        setSnackbarErrorOpen(true);
      }
    }
  }, [ipoDataByDateSuccess, loadClicked, ipoDataByDate, searchData]);

  useEffect(() => {
    const filteredData = ipoDataByDate?.results || [];
    setDisplayData(filteredData);
    if (ipoDataByDate?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (ipoDataByDate?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [ipoDataByDate]);

  const handleReset = () => {
    setId("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
    reset();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setValue("id", value);
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
    }, 500),
    [setValue]
  );

  return (
    <React.Fragment>
      <ErrorBar
        snackbarOpen={snackbarErrorOpen}
        setSnackbarOpen={setSnackbarErrorOpen}
        message={errorMsgs}
      />
      <Box>
        <Typography
          sx={{
            mt: 3,
            mb: 1,
            fontSize: "16px",
            fontWeight: 600,
            lineHeight: "19px",
            color: "#212121",
            textAlign: "center",
            width: "max-content",
            borderBottom: `1px solid ${theme.palette.secondary.main}`,
          }}
        >
          IPO/FPO/Right Share Alloted List
        </Typography>
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "end",
            width: "75%",
            gap: 2,
          }}
        >
          <SearchText
            title="Search"
            onChange={(e) => debouncedSetId(e.target.value)}
          />
          <Box
            component="form"
            onSubmit={handleSubmit(handleLoad)}
            sx={{ display: "flex", gap: 1, alignItems: "end" }}
          >
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
              maxDateValue={dayjs()}
            />
            <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
          </Box>
        </Box>

        <ExportButton
          baseURL={`/accounting/api/v1/ipo/?from_date=${
            searchData.from_date
          }&to_date=${searchData.to_date}&search=${id}&page=${
            pagination.pageIndex + 1
          }&per_page=${pageSize}`}
          filename="Allotment List.csv"
        />
      </Box>

      <Box
        sx={{
          mt: 3,
        }}
      >
        {displayData?.length > 0 ? (
          <Box sx={{ width: "100%" }}>
            <ReceiptTable
              columns={IPOFPOAllotedTableHeaders}
              data={displayData}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPages}
              setPageSize={setPageSize}
            />
          </Box>
        ) : (
          <Box sx={{ 
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center", 
            mt: 8 }}>
            <Empty
              imageStyle={{ height: 150, width: 150 }} 
              description="No Data Available" />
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
    </React.Fragment>
  );
};

export default IPOFPORightAllotedList;

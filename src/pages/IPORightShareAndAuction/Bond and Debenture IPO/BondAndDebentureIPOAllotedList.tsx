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
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import { IPOData } from "constants/Ipo/IpoTable";
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";
import { useGetBDIPOAllotedList } from "services/BondAndDebenture/BondDebentureIPOServices";
import { BDAllotedTableHeaders } from "constants/BondDebentureIPOAuction/BondDebentureIPOTableHeaders";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    id: yup.number(),
  })
  .required();

const BondAndDebentureIPOAllotmentList = () => {
  const theme = useTheme();
  const { control, handleSubmit, register, setValue, reset } = useForm({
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
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: allotedBDIPOList, refetch } = useGetBDIPOAllotedList(
    pagination.pageIndex + 1,
    pageSize,
    searchData?.from_date,
    searchData?.to_date,
    id
  );

  const totalPages = Math.ceil(allotedBDIPOList?.count / pageSize);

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
      }
    } else {
      setErrorMsgs("Both start and end dates must be selected.");
      setSnackbarErrorOpen(true);
    }
  };

  useEffect(() => {
    setDisplayData(allotedBDIPOList?.results ?? []);
    if (allotedBDIPOList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (allotedBDIPOList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [allotedBDIPOList]);

  const handleSearchId = (data) => {
    setId(data.id || "");
  };

  const handleReset = () => {
    setId("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    reset();
    refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setValue("id", value);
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
      <Box
        component="form"
        onSubmit={handleSubmit(handleLoad)}
        sx={{ width: "50px" }}
      >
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
          {" "}
          Search Filters{" "}
        </Typography>
      </Box>
      <Box
        component="form"
        onSubmit={handleSubmit(handleSearchId)}
        sx={{ width: "100%", display: "flex", gap: 2, marginTop: 3, mb: 3 }}
      >
        <SearchText
          title="Search"
          {...register("id")}
          onChange={(e) => debouncedSetId(e.target.value)}
          onClick={handleSubmit(handleSearchId)}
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

      <Box
        sx={{
          mt: 3,
          maxWidth: "1500px",
        }}
      >
        {displayData?.length > 0 ? (
          <Box sx={{ width: "100%" }}>
            <ReceiptTable
              columns={BDAllotedTableHeaders}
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
        )}
      </Box>
    </React.Fragment>
  );
};

export default BondAndDebentureIPOAllotmentList;

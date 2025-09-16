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
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";
import { AuctionTableList } from "constants/Auction/AuctionTable";
import { useGetBDAuctionApprovedList } from "services/BondAndDebenture/BondDebentureAuctionServices";
import { BDApprovedTableHeaders } from "constants/BondDebentureIPOAuction/BondDebentureIPOTableHeaders";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    id: yup.number(),
  })
  .required();

const BondAndDebentureAuctionList = () => {
  const theme = useTheme();
  const { control, handleSubmit, register, reset, setValue } = useForm({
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
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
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

  const {
    data: auctionData,
    refetch: auctionDataRefetch,
    isSuccess: auctionDataSuccess,
  } = useGetBDAuctionApprovedList(
    pagination.pageIndex + 1,
    pageSize,
    searchData.from_date,
    searchData.to_date,
    id
  );

  const totalPages = Math.ceil(auctionData?.count / pageSize);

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
      setLoadClicked(true);
    } else {
      setErrorMsgs("Both start and end dates must be selected.");
      setSnackbarErrorOpen(true);
    }
  };

  useEffect(() => {
    auctionDataRefetch();
    if (auctionDataSuccess && loadClicked) {
      setDisplayData(auctionData?.results ?? []);
    }
  }, [auctionDataSuccess, loadClicked, searchData, auctionDataRefetch]);

  useEffect(() => {
    setDisplayData(auctionData?.results ?? []);
    if (auctionData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (auctionData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [auctionData]);

  const handleSearchId = (data) => {
    setId(data.id || "");
  };

  const handleReset = () => {
    setId("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    auctionDataRefetch();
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
    <React.Fragment>
      <ErrorBar
        snackbarOpen={snackbarErrorOpen}
        setSnackbarOpen={setSnackbarErrorOpen}
        message={errorMsgs}
      />
      <Box
        component="form"
        onSubmit={handleSubmit(handleLoad)}
        sx={{ width: "50px", paddingTop: 1 }}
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

      <Box sx={{ width: "100%", display: "flex", gap: 2, marginTop: 3, mb: 2 }}>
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
              next={next}
              prev={prev}
              data={displayData}
              pageCount={totalPages}
              pagination={pagination}
              setPageSize={setPageSize}
              columns={BDApprovedTableHeaders}
              setPagination={setPagination}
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

export default BondAndDebentureAuctionList;

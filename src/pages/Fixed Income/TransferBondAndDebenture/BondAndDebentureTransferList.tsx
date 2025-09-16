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
import ReceiptTable from "components/Table/TanstackTable";
import { TransferredBDListTableHeader } from "constants/DebentureBond/TransferUnlistedBDTableHeader";
import { useGetAllBDTransferredList } from "services/BondAndDebenture/TransferBDServices";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    id: yup.number(),
  })
  .required();
export default function TransferBondAndDebentureList() {
  const theme = useTheme();
  const { handleSubmit, register, reset, setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchValue, setSearchValue] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState({
    from_date: "",
    to_date: "",
  });

  const { data: transferredBDList, refetch } = useGetAllBDTransferredList(
    searchValue,
    pagination.pageIndex + 1,
    pageSize
  );

  const totalPageCount = Math.ceil(transferredBDList?.count / pageSize);

  const handleLoad = (data) => {
    setSearchValue(data.id || "");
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
    }
  };

  useEffect(() => {
    setDisplayData(transferredBDList?.results ?? []);
    if (transferredBDList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (transferredBDList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [transferredBDList]);

  const handleReset = () => {
    setSearchValue("");
    reset();
    refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchValue(value);
      setValue("id", value);
    }, 500),
    [setValue]
  );

  return (
    <React.Fragment>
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
          Transfer History
        </Typography>
      </Box>
      <Box
        component="form"
        onSubmit={handleSubmit(handleLoad)}
        sx={{
          width: "100%",
          display: "flex",
        }}
      >
        <SearchText
          title="Search"
          {...register("id")}
          onChange={(e) => debouncedSetId(e.target.value)}
          onClick={handleSubmit(handleLoad)}
        />
        {/* <Box sx={{ mt: -2 }}>
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
            />
          </Box> */}
        {/* <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} /> */}
      </Box>
      <Box sx={{ mt: 2 }}>
        {displayData?.length > 0 ? (
          <Box
            sx={{
              mt: 2,
            }}
          >
            <ReceiptTable
              next={next}
              prev={prev}
              data={displayData}
              pagination={pagination}
              setPageSize={setPageSize}
              pageCount={totalPageCount}
              setPagination={setPagination}
              columns={TransferredBDListTableHeader}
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
    </React.Fragment>
  );
}

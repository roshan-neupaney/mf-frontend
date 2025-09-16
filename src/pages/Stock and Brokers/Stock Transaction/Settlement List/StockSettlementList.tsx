import React, { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Box, useTheme, Typography, SelectChangeEvent } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import { useGlobalStore } from "store/GlobalStore";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ExportButton from "components/Button/ExportButton";
import DropdownWithIcon from "components/Button/DropDown";
import ReceiptTable from "components/Table/TanstackTable";
import { SettlementListTableEntryHeader } from "constants/Stock Transaction/SettlementListTable";
import { useGetStockTransactionSettlementListDate } from "services/Stock Transaction/StockTransactionService";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    search: yup.string(),
  })
  .required();

const txnOptions = [
  { value: "all", label: "All" },
  { value: "purchase", label: "Purchase" },
  { value: "sell", label: "Sell" },
];

const StockSettlementList = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit, setValue, reset } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });
  const [search, setSearch] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [txnType, setTxnType] = useState<string>("all");

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: settlementListDataByDate } =
    useGetStockTransactionSettlementListDate(
      searchData.from_date ? searchData.from_date : FYStartDate,
      searchData?.to_date,
      pagination.pageIndex + 1,
      pageSize,
      search,
      txnType === "all" ? "" : txnType
    );

  const totalPageCount = Math.ceil(
    settlementListDataByDate?.responseData?.count / pageSize
  );

  const handleLoad = (data) => {
    // setSearch(data.search || "");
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
        setPagination({ pageIndex: 0, pageSize: 10 });
      }
    }
  };

  useEffect(() => {
    if (settlementListDataByDate?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (settlementListDataByDate?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [settlementListDataByDate]);

  const handleChangeTxnType = (e: SelectChangeEvent<typeof txnType>) => {
    setTxnType(e.target.value);
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const handleReset = () => {
    setSearch("");
    reset();
    setPagination({ pageIndex: 0, pageSize: 10 });
    setSearchData({ from_date: "", to_date: "" });
  };

  const debouncedSetSearch = useCallback(
    debounce((value) => {
      setSearch(value);
      setValue("search", value);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [setValue]
  );

  return (
    <>
      <Box>
        <HeaderDesc title="Settlement List" />
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: 1,
            alignItems: "end",
          }}
        >
          <Box
            sx={{
              width: "100%",
              display: "flex",
              alignItems: "end",
              gap: 1,
              my: 1,
            }}
          >
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetSearch(e.target.value)}
            />
            <Box
              component="form"
              onSubmit={handleSubmit(handleLoad)}
              sx={{ width: "250px", display: "flex", gap: 1 }}
            >
              <DateField
                control={control}
                dateLabel1="Date (From)"
                dateLabel2="Date (To)"
                maxDateValue={dayjs()}
              />
            </Box>
            <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/stock_transactions/list-stock-settlement/?is_settlement=true&from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&page=${
              pagination.pageIndex + 1
            }&per_page=${pageSize}&search=${search}&txn_type=${
              txnType === "all" ? "" : txnType
            }`}
            filename="Settlement List.csv"
          />
        </Box>

        <Box sx={{ mb: 2 }}>
          <DropdownWithIcon
            options={txnOptions}
            value={txnType}
            onChange={handleChangeTxnType}
          />
        </Box>
      </Box>
      {settlementListDataByDate?.responseData?.results?.length > 0 ? (
        <Box>
          <ReceiptTable
            columns={SettlementListTableEntryHeader}
            data={settlementListDataByDate?.responseData?.results ?? []}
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
    </>
  );
};

export default StockSettlementList;

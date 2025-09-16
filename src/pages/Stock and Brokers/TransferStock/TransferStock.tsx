import { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ReceiptTable from "components/Table/TanstackTable";
import { TransferStockTableEntryHeader } from "constants/TransferStock/TransferStockTableHeader";
import { useGetAllUnlistedStockData } from "services/TransferStock/TransferStockServices";
import ExportButton from "components/Button/ExportButton";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    id: yup.number(),
  })
  .required();

export default function TransferStock() {
  const theme = useTheme();
  const { 
    // handleSubmit, 
    // register, 
    reset, 
    setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const [search, setSearch] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState({
    from_date: "",
    to_date: "",
  });

  const { data: unlistedStockData, isSuccess: unlistedDataSuccess } =
    useGetAllUnlistedStockData(search, pageSize, pagination.pageIndex + 1);

  const totalPageCount = Math.ceil(unlistedStockData?.count / pageSize);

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
        setPagination({pageIndex: 0, pageSize: 10})
      }
    }
  };

  useEffect(() => {
    if (unlistedStockData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (unlistedStockData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [unlistedStockData]);

  useEffect(() => {
    if (unlistedDataSuccess) {
      setDisplayData(unlistedStockData?.results ?? []);
    }
  }, [unlistedStockData, unlistedDataSuccess]);

  const handleReset = () => {
    setSearch("");
    reset();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearch(value);
      setPagination({pageIndex: 0, pageSize: 10})
      // setValue("search", value);
    }, 500),
    [setValue]
  );

  return (
    <>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ width: "50px" }}>
          <Typography
            sx={{
              mt: 2,
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            Unlisted Stocks
          </Typography>
        </Box>
        <Box
          // component="form"
          // onSubmit={handleSubmit(handleLoad)}
          sx={{
            display: "flex",
            justifyContent:'space-between',
            alignItems:'end',
          }}
        >
          <SearchText
            title="Search"
            // {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            // onClick={handleSubmit(handleLoad)}
          />

          <Box>
          <ExportButton
           baseURL={`/accounting/api/v1/parameters/transfer-share/?search=${search}&page=${pagination.pageIndex+1}&per_page=${pageSize}`}
           filename="Unlisted Stock List.csv"
           />
           </Box>
        </Box>
        <Box>
          {unlistedStockData?.results?.length === 0 ? (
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
          ) : (
            <Box
              sx={{}}
            >
              <ReceiptTable
                columns={TransferStockTableEntryHeader}
                data={displayData}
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
    </>
  );
}

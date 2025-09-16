import { useEffect, useState, useCallback } from "react";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";
import debounce from "utils/Debounce";
import SearchText from "components/Button/Search";
import ReceiptTable from "components/Table/TanstackTable";
import { StockBrokerTableHeader } from "constants/Stocks Broker/StockBrokerListTable";
import { useGetStockBrokerData } from "services/StockBroker/StockBrokerServices";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ExportButton from "components/Button/ExportButton";

export default function StockBrokerList() {
  const theme = useTheme();
  const { handleSubmit, register, setValue } = useForm({});

  const [search , setSearch] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  // const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: StockBrokerList } = useGetStockBrokerData(
    pagination.pageIndex + 1,
    pageSize,
    search
  );

  const totalPageCount = Math.ceil(
    StockBrokerList?.responseData?.count / pageSize
  );

  useEffect(() => {
    if (StockBrokerList?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (StockBrokerList?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [StockBrokerList]);

  // const handleSearch = (data) => {
  //   setId(data.id || "");
  // };

  const handleReset = () => {
    setSearch("");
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
    <Box sx={{ mt: 3 }}>
       
      <HeaderDesc title="Stock Broker List" />
      <Box
        // component="form"
        // onSubmit={handleSubmit(handleSearch)}
        sx={{ my:2, display: "flex", justifyContent: "space-between", alignItems: "end", 
         }}
      >
        <SearchText
          title="Search"
          // {...register("id")}
          onChange={(e) => debouncedSetSearch(e.target.value)}
          // onClick={handleSubmit(handleSearch)}
        />
        <Box>
          <ExportButton
            baseURL={`/accounting/api/v1/parameters/stock-broker/?page=${pagination.pageIndex + 1}&per_page=${pageSize}&search=${search}`}
            filename="StockBrokerList.csv"
          />
        </Box>
      </Box>

      {StockBrokerList?.responseData?.results?.length > 0 ? (
        <Box
          sx={{
          }}
        >
          <ReceiptTable
            columns={StockBrokerTableHeader}
            data={StockBrokerList?.responseData?.results ?? []}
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
  );
}

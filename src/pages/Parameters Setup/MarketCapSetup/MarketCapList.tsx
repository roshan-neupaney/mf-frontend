import React, { useEffect, useState } from "react";
import { Empty } from "antd";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";

import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import { MarketCapTableColumns } from "constants/MarketCap/MarketCapTableHeader";
import { useGetMarketCapList } from "services/MarketCap/MarketCapService";
import ExportButton from "components/Button/ExportButton";

const MarketCapList = () => {
  const theme = useTheme();

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: MarketCapData, refetch } = useGetMarketCapList(
    pagination.pageIndex + 1,
    pageSize
  );

  const totalPageCount = Math.ceil(MarketCapData?.count / pageSize);

  useEffect(() => {
    if (MarketCapData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (MarketCapData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [MarketCapData]);

  const handleReset = () => {
    refetch();
  };

  return (
    <React.Fragment>
      <Box sx={{ mt: 3, mb: 1 ,display: "flex", alignItems:'end', justifyContent: "space-between", 
        // maxWidth: "1950px",
        // width: {md: "110%", lg: "162%", xl: "162%"},
         }}>
        <HeaderDesc title="Market Cap List" />
         <ExportButton 
          baseURL={`/accounting/api/v1/parameters/market-cap/?page=${pagination.pageIndex + 1}&pageSize=${pageSize}`}
          filename="MutualCapList.csv"
        />
      </Box>

      {MarketCapData?.results?.length === 0 ? (
        <Box
          sx={{
            // maxWidth: "1450px",
            // width: { xl: "125%", lg: "125%", md: "110%" },
          }}
        >
          <ReceiptTable 
          columns={MarketCapTableColumns} 
          data={[]} 
          />
          <Box sx={{ 
            // maxWidth: "1950px",
            // width: { xl: "125%", lg: "125%", md: "110%" },
            textAlign: "center", 
            mt: 8 
            }}>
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
        </Box>
      ) : (
        <Box sx={{ 
          // maxWidth: "1500px",
          // width: { xl: "125%", lg: "125%", md: "110%" },
          }}>
          <ReceiptTable
            columns={MarketCapTableColumns}
            data={MarketCapData?.results ?? []}
            pagination={pagination}
            setPagination={setPagination}
            next={next}
            prev={prev}
            pageCount={totalPageCount}
            setPageSize={setPageSize}
          />
        </Box>
      )}
    </React.Fragment>
  );
};

export default MarketCapList;

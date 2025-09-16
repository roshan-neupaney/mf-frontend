import React, { useState, useCallback, useEffect } from "react";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import SearchText from "components/Button/Search";
import ReceiptTable from "components/Table/TanstackTable";

import { useGetStockInfoReport } from "services/Reporting/Stock Information/StockInformationServices";
import { StockInformationTableHeader } from "constants/StockInformation/StockInformationTableHeader";
import ExportButton from "components/Button/ExportButton";

export default function StockInformation() {
  const theme = useTheme();
  const { setValue, reset } = useForm({});

  const [id, setId] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: stockInfoData } = useGetStockInfoReport(
    id,
    pagination.pageIndex + 1,
    pageSize
  );
  const totalPageCount = Math.ceil(stockInfoData?.meta?.count / pageSize);

  const handleReset = () => {
    reset();
    setId("");
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [setValue]
  );

  useEffect(() => {
    if (stockInfoData?.meta?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (stockInfoData?.meta?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [stockInfoData]);

  return (
    <React.Fragment>
      <Box
        component="form"
        sx={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 1 }}
      >
        <Box sx={{ width: "50px" }}>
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
            Stock Entries{" "}
          </Typography>
        </Box>
        <Box
          // component="form"
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end", 
          }}
        >
          <SearchText
            title="Search"
            onChange={(e) => debouncedSetId(e.target.value)}
          />
          <ExportButton
            baseURL={`/accounting/api/v1/reporting/stock-information/?symbol=${id}&page=${pagination.pageIndex + 1}&per_page=${pageSize}`}
            filename="Pending Journal Entries.csv"
          />
        </Box>
        <Box>
        {stockInfoData?.responseData?.length > 0 ? (
          <ReceiptTable
            columns={StockInformationTableHeader}
            data={stockInfoData?.responseData ?? []}
            pagination={pagination}
            setPagination={setPagination}
            next={next}
            prev={prev}
            pageCount={totalPageCount}
            setPageSize={setPageSize}
          />
        ) : (
          <>
           <ReceiptTable
            columns={StockInformationTableHeader}
            data={[]}
          />
            <Box
              sx={{
               display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                mt: 5,
              }}
            >
              <Empty imageStyle={{}} description="No Data Available" />

              <Typography
                onClick={handleReset}
                sx={{
                  color: theme.palette.primary[700],
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Reset Filters
              </Typography>
            </Box>
                </>
          )}
        </Box>
      </Box>
    </React.Fragment>
  );
}

import { useCallback, useEffect, useState } from "react";
import { PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Box, Typography, useTheme } from "@mui/material";
import debounce from "utils/Debounce";
import SearchText from "components/Button/Search";
import ReceiptTable from "components/Table/TanstackTable";
import { useGetLTPUpdate } from "services/LTPUpdate/LTPUpdateServices";
import { LTPApprovalTableEntryHeader } from "constants/LTPUpdate/LTPUpdateApprovalTable";
import ExportButton from "components/Button/ExportButton";

const LTPUpdateList = () => {
  const theme = useTheme();
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<string>("10");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });

  const { data: ltpUpdateData } =
    useGetLTPUpdate(
      pagination?.pageIndex + 1,
      searchFilter ? searchFilter : "",
      pageSize
    );

  const toalPageCount = Math.ceil(ltpUpdateData?.count / Number(pageSize));

  useEffect(() => {
    if (ltpUpdateData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (ltpUpdateData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [ltpUpdateData]);

  const debouncedSetValue = useCallback(
    debounce((value) => {
      setSearchFilter(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [searchFilter]
  );

  const handleReset = () => {
    setSearchFilter("");
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  return (
    <>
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
              LTP Imported Data List
            </Typography> 
          </Box>
          <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}>
              <SearchText
                title="Search"
                onChange={(e) => debouncedSetValue(e.target.value)}
              />
              <ExportButton
                baseURL={`/accounting/api/v1/parameters/ltp/?page=${pagination.pageIndex + 1}&symbol=${searchFilter}&per_page=${pageSize}`}
                filename="LTP Update List.csv"
              />
            </Box>
            <Box>
              {ltpUpdateData?.results.length > 0 ? (
                <ReceiptTable
                  columns={LTPApprovalTableEntryHeader}
                  data={ltpUpdateData?.results ?? []}
                  pagination={pagination}
                  setPagination={setPagination}
                  pageCount={toalPageCount}
                  next={next}
                  prev={prev}
                  setPageSize={setPageSize}
                />
              ) : (
                <>
                  <ReceiptTable
                    columns={LTPApprovalTableEntryHeader}
                    data={[]}
                  />
                  <Box
                    sx={{
                      fontSize: "16px",
                      // fontWeight: 600,
                      lineHeight: "19px",
                      color: "#212121",
                      textAlign: "center",
                      marginTop: "50px",
                      marginLeft: "100px",
                    }}
                  >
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
                </>
              )}
            </Box>
          </Box>
    </>
  );
};

export default LTPUpdateList;

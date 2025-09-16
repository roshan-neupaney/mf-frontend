import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import { useGlobalStore } from "store/GlobalStore";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ExportButton from "components/Button/ExportButton";
import ReceiptTable from "components/Table/TanstackTable";
import { DividentSettlementTableList } from "constants/Dividends/DividentSettlementTableList";
import { useGetDividendSettlementList } from "services/Dividend/DividendService";

const SettlementList = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { handleSubmit, control, setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
      search: "",
    },
  });

  const [search, setSearch] = useState<string>("");
  const [nextSettlement, setNextSettlement] = useState<boolean>(false);
  const [prevSettlement, setPrevSettlement] = useState<boolean>(false);
  const [paginationSettlement, setPaginationSettlement] =
    useState<PaginationState>({
      pageIndex: 0,
      pageSize: 10,
    });

  const [searchSettlementData, setSearchSettlementData] = useState({
    from_date: "",
    to_date: "",
  });
  const [pageSize, setPageSize] = useState<number>(10);

  const { data: dividendSettlementData } = useGetDividendSettlementList(
    paginationSettlement.pageIndex + 1,
    searchSettlementData.from_date
      ? searchSettlementData.from_date
      : FYStartDate,
    searchSettlementData.to_date,
    search,
    pageSize
  );

  const totalPagesSettlement = Math.ceil(
    dividendSettlementData?.count / pageSize
  );

  useEffect(() => {
    if (dividendSettlementData?.next === null) {
      setNextSettlement(true);
    } else {
      setNextSettlement(false);
    }
    if (dividendSettlementData?.previous === null) {
      setPrevSettlement(true);
    } else {
      setPrevSettlement(false);
    }
  }, [dividendSettlementData]);

  const handleLoadSettlement = (data) => {
    setSearch(data.search || "");
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      setSearchSettlementData({
        from_date: formattedFromDate,
        to_date: formattedToDate,
      });
      setPaginationSettlement({ pageIndex: 0, pageSize: 10 });
    }
  };

  const handleReset = () => {
    setSearch("");
    setSearchSettlementData({
      from_date: "",
      to_date: "",
    });
    setPaginationSettlement({ pageIndex: 0, pageSize: 10 });
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearch(value);
      setValue("search", value);
      setPaginationSettlement({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [setValue]
  );

  // useEffect(() => {
  //   if (searchSettlementData || schemaN) {
  //     paginationSettlement.pageIndex = 0;
  //   }
  // }, [searchSettlementData, schemaN]);

  return (
    <>
      <Box>
        <Typography
          sx={{
            fontSize: "16px",
            mb: 2,
            fontWeight: 600,
            lineHeight: "19px",
            color: "#212121",
            textAlign: "center",
            width: "max-content",
            borderBottom: `1px solid ${theme.palette.secondary.main}`,
          }}
        >
          List of Dividend Settlement
        </Typography>
        <Box sx={{ mt: 2 }}>
          <Box
            sx={{
              mb: 2,
              display: "flex",
              alignItems: "end",
              justifyContent: "space-between",
            }}
          >
            <Box
              sx={{
                width: "75%",
                display: "flex",
                alignItems: "end",
                gap: 2,
              }}
            >
              <SearchText
                title="Search"
                onChange={(e) => debouncedSetId(e.target.value)}
              />
              <Box sx={{ mt: -2 }}>
                <DateField
                  control={control}
                  dateLabel1="Date (From)"
                  dateLabel2="Date (To)"
                />
              </Box>
              <RoundedButton
                title1="Load"
                onClick1={handleSubmit(handleLoadSettlement)}
              />
            </Box>

            <ExportButton
              baseURL={`/accounting/api/v1/dividend/list-dividend-settlement/?from_date=${
                searchSettlementData.from_date
              }&page=${paginationSettlement.pageIndex + 1}&to_date=${
                searchSettlementData.to_date
              }&search=${search}&per_page=${pageSize}`}
              filename="Dividend Settlement List.csv"
            />
          </Box>
          {dividendSettlementData?.results?.length === 0 ? (
            <Box>
              <ReceiptTable columns={DividentSettlementTableList} data={[]} />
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
            </Box>
          ) : (
            <Box>
              <ReceiptTable
                columns={DividentSettlementTableList}
                data={dividendSettlementData?.results ?? []}
                next={nextSettlement}
                prev={prevSettlement}
                pageCount={totalPagesSettlement}
                pagination={paginationSettlement}
                setPagination={setPaginationSettlement}
                setPageSize={setPageSize}
              />
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
};

export default SettlementList;

import { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, SelectChangeEvent, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import { useGlobalStore } from "store/GlobalStore";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import DropdownWithIcon from "components/Button/DropDown";
import ReceiptTable from "components/Table/TanstackTable";
import ExportButton from "components/Button/ExportButton";
import { useGetFixedDepositCancelledData } from "services/Fixed Deposit/FixedDepositService";
import {
  CancelFDTableList,
  CancelledFixedDepositTableEntryHeader,
} from "constants/FixedDepositTable/FixedDepositeCancelTableHeaders";

const filterOptions = [
  { value: "all", label: "All" },
  { value: "Settled", label: "Settled" },
  { value: "Cancelled", label: "Cancelled" },
];

const CancelledSettledFDList = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit, setValue, reset } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
      id: "",
    },
  });

  const [id, setId] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [filterType, setFilterType] = useState<string>("all");
  const [displayData, setDisplayData] = useState<CancelFDTableList[]>([]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: CancelledFixedDepositData } = useGetFixedDepositCancelledData(
    pagination.pageIndex + 1,
    searchData.from_date ? searchData.from_date : FYStartDate,
    searchData.to_date,
    id,
    pageSize,
    filterType === "all" ? "" : filterType
  );

  const totalPageCount = Math.ceil(
    CancelledFixedDepositData?.responseData?.count / pageSize
  );

  useEffect(() => {
    setDisplayData(CancelledFixedDepositData?.responseData?.results ?? []);
    if (CancelledFixedDepositData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (CancelledFixedDepositData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [CancelledFixedDepositData]);

  const handleChangeFilterType = (e: SelectChangeEvent<typeof filterType>) => {
    setFilterType(e.target.value);
  };

  const handleLoad = (data) => {
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      setSearchData({
        from_date: formattedFromDate,
        to_date: formattedToDate,
      });
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
    }
  };

  const handleReset = () => {
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setId("");
    reset();
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
    setFilterType("all");
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setValue("id", value);
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
    }, 500),
    [setValue]
  );

  return (
    <>
      <Box>
        <Box sx={{ mt: 3 }}>
          <HeaderDesc title="Cancel/Settle Fixed Deposit List" />
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "end",
              width: "75%",
              gap: 2,
            }}
          >
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetId(e.target.value)}
            />
            <Box
              component="form"
              onSubmit={handleSubmit(handleLoad)}
              sx={{ display: "flex", gap: 1, alignItems: "end" }}
            >
              <DateField
                control={control}
                dateLabel1="Date (From)"
                dateLabel2="Date (To)"
                maxDateValue={dayjs()}
              />
              <RoundedButton
                title1="Load"
                onClick1={handleSubmit(handleLoad)}
              />
            </Box>
          </Box>

          <ExportButton
            baseURL={`/accounting/api/v1/fix-deposit/list-cancel-fix-deposit/?from_date=${
              searchData.from_date
            }&page=${pagination.pageIndex + 1}&to_date=${
              searchData.to_date
            }&search=${id}&per_page=${pageSize}&status=${
              filterType === "all" ? "" : filterType
            }`}
            filename="Cancel/Settle Fixed Deposit List.csv"
          />
        </Box>

        <Box>
          <DropdownWithIcon
            options={filterOptions}
            value={filterType}
            onChange={handleChangeFilterType}
          />
        </Box>

        {CancelledFixedDepositData?.responseData?.results?.length === 0 ? (
          <Box
            sx={{
              mt: 3,
            }}
          >
            <ReceiptTable
              columns={CancelledFixedDepositTableEntryHeader}
              data={displayData}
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
          <Box
            sx={{
              mt: 3,
            }}
          >
            <ReceiptTable
              columns={CancelledFixedDepositTableEntryHeader}
              data={CancelledFixedDepositData?.responseData?.results ?? []}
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
    </>
  );
};

export default CancelledSettledFDList;

import React, { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Box, SelectChangeEvent, Typography, useTheme } from "@mui/material";
import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";

import { DebentureSettlementTableList } from "constants/DebentureBond/DebentureBondSalesTable";
import { useGetBondAndDebentureSalesData } from "services/BondAndDebenture/BondAndDebenture";
import ExportButton from "components/Button/ExportButton";
import DropdownWithIcon from "components/Button/DropDown";
import { useGlobalStore } from "store/GlobalStore";

const txnOptions = [
  { value: "all", label: "All" },
  { value: "purchase", label: "Purchase" },
  { value: "sell", label: "Sell" },
];

const ListOfDebentureAndBond = () => {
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
  const [pageSize, setPageSize] = useState<number>(10);
  const [txnType, setTxnType] = useState<string>("all");
  const [searchNext, setSearchNext] = useState<boolean>(false);
  const [searchPrev, setSearchPrev] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: DebentureSalesData } = useGetBondAndDebentureSalesData(
    pagination.pageIndex + 1,
    searchData.from_date ? searchData.from_date : FYStartDate,
    searchData.to_date,
    id,
    pageSize,
    txnType === "all" ? "" : txnType
  );

  const totalPageCount = Math.ceil(DebentureSalesData?.meta?.count / pageSize);

  useEffect(() => {
    if (DebentureSalesData?.meta?.next === null) {
      setSearchNext(true);
    } else {
      setSearchNext(false);
    }
    if (DebentureSalesData?.meta?.previous === null) {
      setSearchPrev(true);
    } else {
      setSearchPrev(false);
    }
  }, [DebentureSalesData]);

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

  const handleChangeTxnType = (e: SelectChangeEvent<typeof txnType>) => {
    setTxnType(e.target.value);
    setPagination({ pageIndex: 0, pageSize: 10 });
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
    <Box>
      <Typography
        sx={{
          fontSize: "16px",
          fontWeight: 600,
          lineHeight: "19px",
          color: "#212121",
          textAlign: "center",
          width: "max-content",
          borderBottom: `1px solid ${theme.palette.secondary.main}`,
          mt: 2,
        }}
      >
        Bond Settlement List
      </Typography>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          // maxWidth: "1900px",
          // width: { sm: "100%", md: "110%", lg: "165%" },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "end",
            width: "70%",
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
            <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
          </Box>
        </Box>

        <ExportButton
          baseURL={`/accounting/api/v1/bonds/transactions?is_settled=True&txn_type=sell&from_date=${
            searchData.from_date
          }&page=${pagination.pageIndex + 1}&to_date=${
            searchData.to_date
          }&search=${id}&per_page=${pageSize}`}
          filename="Bond and Debenture Settlement List.csv"
        />
      </Box>

      <Box sx={{ mt: 1 }}>
        <DropdownWithIcon
          options={txnOptions}
          value={txnType}
          onChange={handleChangeTxnType}
        />
      </Box>

      {DebentureSalesData?.responseData.length === 0 ? (
        <Box
          sx={{
            mt: 2,
            // maxWidth: "1500px",
            // width: { md: "110%", lg: "125%", xl: "130%" },
          }}
        >
          <ReceiptTable columns={DebentureSettlementTableList} data={[]} />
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
            mt: 2,
            // maxWidth: "1500px",
            // width: { xs: "100%", md: "110%", lg: "125%", xl: "130%" },
          }}
        >
          <ReceiptTable
            columns={DebentureSettlementTableList}
            data={DebentureSalesData?.responseData ?? []}
            pagination={pagination}
            setPagination={setPagination}
            next={searchNext}
            prev={searchPrev}
            pageCount={totalPageCount}
            setPageSize={setPageSize}
          />
        </Box>
      )}
    </Box>
  );
};

export default ListOfDebentureAndBond;

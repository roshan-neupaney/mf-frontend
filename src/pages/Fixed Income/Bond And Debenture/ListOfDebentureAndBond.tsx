import React, { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";
import {
  BondSalesSummary,
  DebentureTableList,
} from "constants/DebentureBond/DebentureBondTable";
import { useGetBondAndDebentureData } from "services/BondAndDebenture/BondAndDebenture";
import ExportButton from "components/Button/ExportButton";

const ListOfDebentureAndBond = () => {
  const theme = useTheme();
  const { control, handleSubmit, setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
      id: "",
    },
  });
  const [id, setId] = useState<string>("");
  const [pageSize, setPageSize] = useState<number>(10);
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

  const { data: DebentureData } = useGetBondAndDebentureData(
    pagination.pageIndex + 1,
    searchData.from_date,
    searchData.to_date,
    id,
    pageSize
  );

  const totalPageCount = Math.ceil(DebentureData?.meta?.count / pageSize);

  useEffect(() => {
    if (DebentureData?.meta?.next === null) {
      setSearchNext(true);
    } else {
      setSearchNext(false);
    }
    if (DebentureData?.meta?.previous === null) {
      setSearchPrev(true);
    } else {
      setSearchPrev(false);
    }
  }, [DebentureData]);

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
    setId("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
  };
  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setValue("id", value);
      setPagination({ ...pagination, pageIndex: 0 });
    }, 500),
    [setValue]
  );

  return (
    <React.Fragment>
      <Box onSubmit={handleSubmit(handleLoad)} component="form">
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
            Bond and Debenture Settlement List
          </Typography>
       <Box sx={{ display: "flex", justifyContent: "space-between", alignItems:"end",
        }}>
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
          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
          </Box>
        </Box>

        <ExportButton
         baseURL={`/accounting/api/v1/bonds?from_date=${searchData.from_date}&page=${pagination.pageIndex + 1}&to_date=${searchData.to_date}&search=${id}&per_page=${pageSize}`}
         filename="Bond and Debenture Settlement List.csv"
        />
        </Box>
        {DebentureData?.responseData?.length === 0 ? (
          <Box
            sx={{
              mt: 2,
            }}
          >
            <ReceiptTable columns={DebentureTableList} data={[]} />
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
            }}
          >
            <ReceiptTable
              columns={DebentureTableList}
              data={DebentureData?.responseData ?? []}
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
      <Box
        sx={{
        }}
      >
        <BondSalesSummary />
      </Box>
    </React.Fragment>
  );
};

export default ListOfDebentureAndBond;

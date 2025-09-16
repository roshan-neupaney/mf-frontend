import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, Button, Typography, useTheme } from "@mui/material";

import DateFormatter from "utils/DateFormatter";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";
import { useGetUnitSIPAllotmentList } from "services/GeneralParameters/UnitSIPAllotmentServices";
import { UnitSIPAllotmentApprovedTable } from "constants/DayCloseTable/UnitSIPAllotmentTableHeader";

const UnitSIPAllotmentList = () => {
  const theme = useTheme();

  const { control, handleSubmit } = useForm<any>({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [pageSize, setPageSize] = useState<number>(10);
  const [isNext, setIsNext] = useState<boolean>(false);
  const [isPrev, setIsPrev] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: UnitSIPAllotmentList } = useGetUnitSIPAllotmentList(
    pagination.pageIndex + 1,
    pageSize,
    searchData.from_date,
    searchData.to_date
  );

  const totalPageCount = Math.ceil(UnitSIPAllotmentList?.count / pageSize || 1);

  useEffect(() => {
    if (UnitSIPAllotmentList?.next === null) {
      setIsNext(true);
    } else {
      setIsNext(false);
    }
    if (UnitSIPAllotmentList?.previous === null) {
      setIsPrev(true);
    } else {
      setIsPrev(false);
    }
  }, [UnitSIPAllotmentList]);

  const handleLoad = (data) => {
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);
      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      if (formattedFromDate && formattedToDate) {
        setSearchData({
          from_date: formattedFromDate,
          to_date: formattedToDate,
        });
      }
    } else {
      setSearchData({
        from_date: dayjs().format("YYYY-MM-DD"),
        to_date: dayjs().format("YYYY-MM-DD"),
      });
    }
  };

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
  };

  return (
    <React.Fragment>
      <Box component="form">
        <Box sx={{ width: "50px", mb: 2 }}>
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
            Admin Allotment List
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
          <DateField
            control={control}
            dateLabel1="Date (From)"
            dateLabel2="Date (To)"
            maxDateValue={dayjs()}
          />

          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        {UnitSIPAllotmentList?.results.length === 0 ? (
          <Box sx={{ textAlign: "center", mt: 8 }}>
            <Empty description="No Data Available" />
            <Button
              onClick={handleReset}
              sx={{
                color: theme.palette.primary.main,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reset Filters
            </Button>
          </Box>
        ) : (
          <Box
            sx={{
              mt: 2,
            }}
          >
            <ReceiptTable
              next={isNext}
              prev={isPrev}
              columns={UnitSIPAllotmentApprovedTable ?? []}
              pagination={pagination}
              setPageSize={setPageSize}
              pageCount={totalPageCount}
              setPagination={setPagination}
              data={UnitSIPAllotmentList?.results ?? []}
            />
          </Box>
        )}
      </Box>
    </React.Fragment>
  );
};

export default UnitSIPAllotmentList;

import React, { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import {
  Box,
  Button,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
  useTheme,
} from "@mui/material";

import DateFormatter from "utils/DateFormatter";
import { useGlobalStore } from "store/GlobalStore";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { AutoBookType } from "constants/DayCloseTable/AutoBookType";
import {
  AutoBookingListAnnualTable,
  AutoBookingListInterestTable,
  AutoBookingListAmortizationTable,
} from "constants/DayCloseTable/AutoBookingTableHeader";
import { useGetAutoBookList } from "services/GeneralParameters/AutoBookingParametersServices";

const AutoBookingList = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit } = useForm<any>({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [pageSize, setPageSize] = useState<number>(10);
  const [isNext, setIsNext] = useState<boolean>(false);
  const [isPrev, setIsPrev] = useState<boolean>(false);
  const [autoBookType, setAutoBookType] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: autoBookList } = useGetAutoBookList(
    pagination.pageIndex + 1,
    pageSize,
    searchData.from_date ? searchData.from_date : FYStartDate,
    searchData.to_date,
    autoBookType
  );

  const autoBookStateValue =
    autoBookList && autoBookList?.results[0]?.annual_operating_fee_calculated
      ? "annual_operating_fee_calculated"
      : autoBookList?.results[0]?.interest_collected
      ? "interest_collected"
      : autoBookList?.results[0]?.bond_debentures_amortized
      ? "bond_debentures_amortized"
      : "annual_operating_fee_calculated";

  const totalPageCount = Math.ceil(autoBookList?.count / pageSize || 1);

  useEffect(() => {
    if (autoBookList?.next === null) {
      setIsNext(true);
    } else {
      setIsNext(false);
    }
    if (autoBookList?.previous === null) {
      setIsPrev(true);
    } else {
      setIsPrev(false);
    }
  }, [autoBookList]);

  const handleAutoBookChange = (event: SelectChangeEvent) => {
    setAutoBookType(event.target.value);
  };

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

  const tableColumns = useMemo(() => {
    switch (autoBookType || autoBookStateValue) {
      case "annual_operating_fee_calculated":
        return AutoBookingListAnnualTable;

      case "interest_collected":
        return AutoBookingListInterestTable;

      case "bond_debentures_amortized":
        return AutoBookingListAmortizationTable;

      default:
        return AutoBookingListAnnualTable;
    }
  }, [autoBookType, autoBookStateValue]);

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
            Approved Auto Booking List
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
          <Box>
            <TypographyLabel title={"Select Auto Book"} />
            <Select
              value={autoBookType}
              onChange={handleAutoBookChange}
              sx={{ minWidth: "245px" }}
              size="small"
              displayEmpty
              renderValue={(selected) => {
                if (!selected) {
                  return <em>Select Autobook Type</em>;
                } else {
                  const selectedItem = AutoBookType.find(
                    (item) => item.value === selected
                  );
                  return selectedItem?.label || selected;
                }
              }}
            >
              {AutoBookType.map((item, index) => (
                <MenuItem key={index} value={item.value}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </Box>

          <DateField
            control={control}
            dateLabel1="Date (From)"
            dateLabel2="Date (To)"
            maxDateValue={dayjs()}
          />

          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        {autoBookList?.results.length === 0 ? (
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
              columns={tableColumns}
              pagination={pagination}
              setPageSize={setPageSize}
              pageCount={totalPageCount}
              setPagination={setPagination}
              data={autoBookList?.results ?? []}
            />
          </Box>
        )}
      </Box>
    </React.Fragment>
  );
};

export default AutoBookingList;

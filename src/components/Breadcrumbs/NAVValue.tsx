import React, { useEffect } from "react";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material";
import { Typography } from "@mui/material";
import { useGlobalStore } from "store/GlobalStore";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import { useGetMutualFundSetupList } from "services/MutualFundSetup/MutualFundSetupServices";
import { useGetStartEndDate } from "services/Reporting/IncomeStatement/IncomeStatementServices";

export interface NavbarDetailProps {
  navValue: number;
  navDate: string;
}

export default function NavbarDetail({ navValue, navDate }: NavbarDetailProps) {
  const theme = useTheme();

  const { data } = useGetMutualFundSetupList(1, 1);
  const { data: dateFilterValues } = useGetStartEndDate();

  const {
    setAllotmentDate,
    setCreateScheme,
    setSchemeType,
    setDayCloseDate,
    setFYStartDate,
    setFYEndDate,
  } = useGlobalStore((state) => ({
    setAllotmentDate: state.setAllotmentDate,
    allotmentDate: state.allotmentDate,
    setDayCloseDate: state.setDayCloseDate,
    dayCloseDate: state.dayCloseDate,
    FYStartDate: state.FYStartDate,
    setFYStartDate: state.setFYStartDate,
    FYEndDate: state.FYEndDate,
    setFYEndDate: state.setFYEndDate,
    schemeType: state.schemeType,
    setSchemeType: state.setSchemeType,
    setCreateScheme: state.setCreateScheme,
    createScheme: state.createScheme,
  }));

  useEffect(() => {
    setDayCloseDate(navDate);
  }, [navValue, navDate, setDayCloseDate]);

  useEffect(() => {
    const allotmentDateValue =
      data?.responseData?.results &&
      data?.responseData?.results[0]?.allotment_date;

    const schemeTypeValue =
      data?.responseData?.results &&
      data?.responseData?.results[0]?.scheme_type;

    const createSchemeValue =
      data?.responseData?.results.length === 1 &&
      data?.responseData?.results[0]?.scheme_disable;

    setAllotmentDate(allotmentDateValue);
    setCreateScheme(!createSchemeValue || true);
    setSchemeType(schemeTypeValue);
    setFYStartDate(
      dateFilterValues && dateFilterValues?.responseData?.from_date
    );
    setFYEndDate(dateFilterValues && dateFilterValues?.responseData?.to_date);
  }, [data, dateFilterValues]);

  return (
    <>
      <Box
        component="section"
        sx={{
          display: "flex",
          gap: 1,
          justifyContent: "space-between",
          alignItems: "center",
          width: "fullWidth",
        }}
      >
        <Typography
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            fontSize: "1rem",
            fontWeight: "500",
            color: theme.palette.secondary.main,
            // color: "black",
          }}
        >
          NAV:{" "}
          {navValue.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
        <Typography
          sx={{
            display: "flex",
            alignItems: "center",
            fontSize: "0.9rem",
            color: theme.palette.grey[700],
          }}
        >
          <EventOutlinedIcon sx={{ fontSize: "1rem", mr: 0.2 }} />
          As of {navDate}
        </Typography>
      </Box>
    </>
  );
}

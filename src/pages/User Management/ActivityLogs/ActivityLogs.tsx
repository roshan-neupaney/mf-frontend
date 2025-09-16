import React, { useState } from "react";
import dayjs from "dayjs";
import { Timeline } from "antd";
import { useForm } from "react-hook-form";

import { CheckCircleOutlined } from "@mui/icons-material";
import { Box, IconButton, Skeleton, Typography } from "@mui/material";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";

import SearchText from "components/Button/Search";
import DateField from "components/DateFilter/DateField";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import { AccountingAdminAPIEndpoints } from "constants/ActivityLogs/ActivityLogs";

import { useGetActivityLogs } from "services/UserManagementServices/ActivityLogsServices";
import SpinningLoader from "components/Loader/Loader";

const CustomEntrGreenDot = (
  <CheckCircleOutlined
    sx={{
      fontSize: "15px",
      color: "#16A34A",
      backgroundColor: "#16A34A",
      borderRadius: "50%",
    }}
  />
);

const CustomPostingGreenDot = (
  <CheckCircleOutlined
    sx={{
      fontSize: "15px",
      color: "#15803D",
      backgroundColor: "#15803D",
      borderRadius: "50%",
    }}
  />
);

const CustomYellowEntryDot = (
  <CheckCircleOutlined
    sx={{
      fontSize: "15px",
      color: "#FACC15",
      backgroundColor: "#FACC15",
      borderRadius: "50%",
    }}
  />
);

const CustomYellowPostingDot = (
  <CheckCircleOutlined
    sx={{
      fontSize: "15px",
      color: "#EAB308",
      backgroundColor: "#EAB308",
      borderRadius: "50%",
    }}
  />
);

const CustomRedDot = (
  <CheckCircleOutlined
    sx={{
      fontSize: "15px",
      color: "#DC2626",
      backgroundColor: "#DC2626",
      borderRadius: "50%",
    }}
  />
);

function ActivityDone(actions) {
  return actions === "POST"
    ? CustomEntrGreenDot
    : actions === "PUT"
    ? CustomYellowEntryDot
    : actions === "PATCH"
    ? CustomYellowPostingDot
    : CustomRedDot;
}

function formatToNepaliTime(dateString) {
  if (!dateString) return "";

  const nepaliTime = new Date(dateString).toLocaleTimeString("ne-NP", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  return nepaliTime;
}

const ActivityLogs = () => {
  const { control } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [pageSize, setPageSize] = useState<number>(50);
  const [pageIndex, setPageIndex] = useState<number>(1);

  const { data: activityLogsData, isLoading } = useGetActivityLogs(pageIndex);

  const PageCount: number = Math.ceil(activityLogsData?.count / pageSize) || 1;

  const handlePrev = () => {
    setPageIndex(pageIndex - 1);
  };

  const handleNext = () => {
    setPageIndex(pageIndex + 1);
  };

  const timelineItem =
    (activityLogsData &&
      activityLogsData?.results?.map((items) => {
        const matchedEndpoint =
          AccountingAdminAPIEndpoints.find((endpoint) => {
            const basePath = endpoint.label.replace("{id}/", "");
            const matchesPath = items.action.startsWith(basePath);
            const matchesMethod =
              endpoint.method === items.request_data?.method;
            return matchesPath && matchesMethod;
          })?.value || items.action;
        return {
          dot: ActivityDone(items.request_data.method),
          children: (
            <>
              <Typography
                sx={{
                  fontSize: "14px",
                  textTransform: "capitalize",
                }}
              >
                <strong style={{ color: "#000000" }}>{matchedEndpoint}</strong>{" "}
                by {items.username}
              </Typography>
              <Typography sx={{ color: "#616161", fontSize: "12px" }}>
                IP Address : {items.ip_address}
              </Typography>{" "}
              <Typography sx={{ color: "#616161", fontSize: "12px" }}>
                {items.timestamp.split("T")[0]}
              </Typography>{" "}
              <Typography sx={{ color: "#616161", fontSize: "12px" }}>
                {formatToNepaliTime(activityLogsData?.results[0].timestamp)}
              </Typography>{" "}
            </>
          ),
        };
      })) ||
    [];

    if (isLoading) {
      return (
        <Box sx={{  }}>
          <SpinningLoader
          />
        </Box>
      );
    }

  return (
    <React.Fragment>
      {/* <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 2,
          // width: "150%",
          my: 2,
        }}
      >
        <SearchText title="Search...." />
        <DateField
          dateLabel1="Date (From)"
          dateLabel2="Date (To)"
          control={control}
        />
      </Box> */}
      <Box my={2}>
        <HeaderDesc title="Activity Logs" />
      </Box>

      <Timeline items={timelineItem} />

      {activityLogsData && activityLogsData?.results?.length > 0 && (
        <Box
          sx={{
            display: "flex",
            width: { xs: "100%", lg: "100%" },
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "row" }}>
            <IconButton
              className="border rounded p-1"
              onClick={() => setPageIndex(1)}
              disabled={!!(pageIndex === 1)}
            >
              <KeyboardDoubleArrowLeftIcon />
            </IconButton>
            <IconButton
              className="border rounded p-1"
              onClick={handlePrev}
              disabled={!!(pageIndex === 1)}
            >
              <KeyboardArrowLeftIcon />
            </IconButton>

            {/* <Box
              sx={{
                display: "flex",
                flexDirection: "row",
                gap: 1,
                alignItems: "center",
                mt: 0,
              }}
            >
              {setPageSize && (
                <select
                  style={{
                    padding: "5px",
                    borderRadius: "5px",
                    border: "1px solid #ccc",
                    fontFamily: "inherit",
                    fontSize: "inherit",
                  }}
                  value={pageSize}
                  onChange={(event) => {
                    if (setPageSize) {
                      setPageSize(Number(event.target.value));
                    }
                  }}
                >
                  {[20, 35, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      Show {size}
                    </option>
                  ))}
                </select>
              )}

              <Typography>Page </Typography>

              {isLoading ? (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Skeleton
                    animation="pulse"
                    variant="rectangular"
                    width={30}
                    height={20}
                  />
                </Box>
              ) : (
                <Typography sx={{ fontWeight: 600 }}>
                  {pageIndex} of {PageCount}
                </Typography>
              )}
            </Box> */}

            <IconButton
              className="border rounded p-1"
              onClick={handleNext}
              disabled={!!(pageIndex === PageCount)}
            >
              <KeyboardArrowRightIcon />
            </IconButton>
            <IconButton
              className="border rounded p-1"
              onClick={() => setPageIndex(PageCount)}
              disabled={!!(pageIndex === PageCount)}
            >
              <KeyboardDoubleArrowRightIcon />
            </IconButton>
          </Box>
        </Box>
      )}
    </React.Fragment>
  );
};

export default ActivityLogs;

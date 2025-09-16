import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { Box, Button, Dialog, Typography, useTheme } from "@mui/material";
import { useGetAllPendingData } from "services/Dashboard/DashboadServices";
import AdminPendingTrxns from "components/AllPendingTrxnList/AdminPendingTrxns";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import {
  usePostCreateUnitSIPAllotment,
  useGetUnitSIPLastAllotmentDate,
} from "services/GeneralParameters/UnitSIPAllotmentServices";

const style = {
  width: 600,
  maxHeight: "80vh",
  overflowY: "auto",
  bgcolor: "background.paper",
  borderRadius: 5,
  px: 3,
  pb: 2,
};

type IAdminAllotmentTypes = {
  from_date: any;
  to_date: any;
};

const UnitSIPAllotment = () => {
  const theme = useTheme();

  const { control, handleSubmit, setValue, watch } =
    useForm<IAdminAllotmentTypes>({
      defaultValues: {
        from_date: dayjs(),
        to_date: dayjs(),
      },
    });

  const allotmentDate = dayjs(useGlobalStore((state) => state.allotmentDate));
  const dayCloseNAVDate = dayjs(useGlobalStore((state) => state.dayCloseDate));
  const fromDate = watch("from_date");

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [openStepper, setOpenStepper] = useState<boolean>(false);
  const [openErrorBar, setOpenErrorBar] = useState<boolean>(false);
  const [openSuccessBar, setOpenSuccessBar] = useState<boolean>(false);

  const { mutate: UnitSIPAllotment, isPending } =
    usePostCreateUnitSIPAllotment();
  const { data: lastAllotmentDate, refetch: UnitSipLastAllotmentDateRefetch } =
    useGetUnitSIPLastAllotmentDate();

  const { data: AdminDataList, isSuccess } = useGetAllPendingData(
    1,
    10,
    "",
    "",
    "admin"
  );

  const isFromDateToday = fromDate
    ? dayjs(fromDate).isSame(dayjs(), "day")
    : false;
  const isFromDatePast = fromDate
    ? dayjs(fromDate).isBefore(dayjs(), "day")
    : false;

  useEffect(() => {
    if (lastAllotmentDate?.responseData?.from_date) {
      const fromDate = dayjs(lastAllotmentDate.responseData.from_date);
      const toDate = fromDate.hour(23).minute(59).second(0);

      setValue("from_date", fromDate);
      setValue("to_date", toDate);
    }
  }, [lastAllotmentDate, setValue]);

  useEffect(() => {
    if (fromDate) {
      const fromDateObj = dayjs(fromDate);
      const isToday = fromDateObj.isSame(dayjs(), "day");
      const isPast = fromDateObj.isBefore(dayjs(), "day");

      if (isPast) {
        const toDate = fromDateObj.hour(23).minute(59).second(0);
        setValue("to_date", toDate);
      } else if (isToday) {
        const currentTime = dayjs();
        const toDate = fromDateObj
          .hour(currentTime.hour())
          .minute(currentTime.minute())
          .second(0);
        setValue("to_date", toDate);
      }
    }
  }, [fromDate, setValue]);

  const handleProceed = (data: IAdminAllotmentTypes) => {
    const payload = {
      from_date: dayjs(data.from_date).format("YYYY-MM-DD HH:mm:ss"),
      to_date: dayjs(data.to_date).format("YYYY-MM-DD HH:mm:ss"),
    };

    UnitSIPAllotment(payload, {
      onSuccess: () => {
        setOpenSuccessBar(true);
        UnitSipLastAllotmentDateRefetch();
      },
      onError: (error: any) => {
        setOpenErrorBar(true);
        if (isAxiosError(error) && error.response) {
          const errorLog = error.response.data;
          setErrorMessage(
            errorLog.details
              ? errorLog.details
              : "An error occured while creating Admin Allotment Entry."
          );
        }
      },
    });
  };

  const handleAlloted = () => {
    if (AdminDataList?.results?.length > 0 && isSuccess) {
      setOpenStepper(true);
    } else {
      handleSubmit(handleProceed)();
    }
  };

  const handleClose = () => {
    setOpenStepper(false);
  };

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={openSuccessBar}
        setSnackbarOpen={setOpenSuccessBar}
        message="Admin Alloted Successfully."
      />
      <ErrorBar
        message={errorMessage}
        snackbarOpen={openErrorBar}
        setSnackbarOpen={setOpenErrorBar}
      />

      <Box>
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
            Admin Allotment Entry
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 3, my: 2 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box>
              <Controller
                name="from_date"
                control={control}
                render={({ field }) => (
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      label="Select From Date & Time"
                      {...field}
                      disabled={true}
                      maxDate={dayjs()}
                      minDate={dayjs(
                        dayCloseNAVDate
                          ? DateFormatterDays.format(dayCloseNAVDate.toString())
                          : allotmentDate
                      )}
                      format="YYYY-MM-DD HH:mm"
                      slotProps={{
                        textField: {
                          size: "small",
                          placeholder: "Auto-set from last allotment",
                          disabled: true,
                        },
                      }}
                      sx={{
                        width: "100%",
                        "& .MuiSvgIcon-root": {
                          width: "18px",
                          height: "18px",
                        },
                        "& .MuiInputBase-input": {
                          cursor: "not-allowed",
                        },
                      }}
                    />
                  </DemoContainer>
                )}
              />
            </Box>
          </LocalizationProvider>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box>
              <Controller
                name="to_date"
                control={control}
                render={({ field }) => (
                  <DemoContainer components={["DateTimePicker"]}>
                    <DateTimePicker
                      label="Select To Date & Time"
                      {...field}
                      format="YYYY-MM-DD HH:mm"
                      ampm={false}
                      shouldDisableDate={() => false}
                      openTo="hours"
                      views={["hours", "minutes"]}
                      timeSteps={{ hours: 1, minutes: 1 }}
                      disabled={isFromDatePast}
                      maxDate={dayjs()}
                      minDateTime={dayjs(fromDate)}
                      maxTime={
                        isFromDateToday && fromDate ? dayjs() : dayjs(fromDate)
                      }
                      slotProps={{
                        textField: {
                          size: "small",
                          placeholder: isFromDatePast
                            ? "Auto-set to 11:59 PM (past date)"
                            : "Select time (date locked)",
                          disabled: isFromDatePast,
                        },
                      }}
                      sx={{
                        width: "100%",
                        "& .MuiSvgIcon-root": {
                          width: "18px",
                          height: "18px",
                        },
                        "& .MuiInputBase-input": {
                          cursor: isFromDatePast ? "not-allowed" : "pointer",
                        },
                      }}
                    />
                  </DemoContainer>
                )}
              />
            </Box>
          </LocalizationProvider>
        </Box>

        <RoundedButton title1="Allot Admin" onClick1={handleAlloted} />
      </Box>

      <Dialog
        open={openStepper}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <Box sx={style}>
          <AdminPendingTrxns />

          <Button
            sx={{
              mt: 1.5,
              width: "100%",
              backgroundColor: theme.palette.error.main,
              color: "white",
              "&:hover": {
                backgroundColor: theme.palette.error.dark,
              },
              "&:disabled": {
                backgroundColor: "#b5b5b5ff",
              },
            }}
            disabled={isPending}
            onClick={handleSubmit(handleProceed)}
          >
            Proceed
          </Button>
        </Box>
      </Dialog>
    </React.Fragment>
  );
};

export default UnitSIPAllotment;

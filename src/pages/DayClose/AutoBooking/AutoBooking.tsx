import React, { useState } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { CalendarMonth } from "@mui/icons-material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  Box,
  Typography,
  useTheme,
  InputAdornment,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import {
  useGetAutoBookDataByDate,
  usePostAutoBookCaculate,
} from "services/GeneralParameters/AutoBookingParametersServices";

type IAutoBookTypes = {
  auto_book: boolean;
  interest_collection: boolean;
  amortization: boolean;
  transaction_date: any;
};

const AutoBooking = () => {
  const theme = useTheme();

  const { control, handleSubmit, watch, reset } = useForm<IAutoBookTypes>({
    defaultValues: {
      auto_book: false,
      amortization: false,
      transaction_date: dayjs(),
      interest_collection: false,
    },
  });

  const allotmentDate = dayjs(useGlobalStore((state) => state.allotmentDate));
  const dayCloseNAVDate = dayjs(useGlobalStore((state) => state.dayCloseDate));
  const transactionDate = dayjs(watch("transaction_date")).format("YYYY-MM-DD");

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [openErrorBar, setOpenErrorBar] = useState<boolean>(false);
  const [openSuccessBar, setOpenSuccessBar] = useState<boolean>(false);

  const { mutate: autoBookCalculate } = usePostAutoBookCaculate();
  const { data: autoBookListByDate } =
    useGetAutoBookDataByDate(transactionDate);

  const isAOFEnabled =
    !autoBookListByDate?.responseData?.aof_enabled ||
    autoBookListByDate?.responseData?.annual_operating_fee_calculated;
  const isDIBEnabled =
    !autoBookListByDate?.responseData?.dib_enabled ||
    autoBookListByDate?.responseData?.interest_collected;
  const isDBDAEnabled =
    !autoBookListByDate?.responseData?.dbda_enabled ||
    autoBookListByDate?.responseData?.bond_debentures_amortized;

  const handleAutoBookCalculate = (data: IAutoBookTypes) => {
    const payload = {
      auto_booking_date: dayjs(data.transaction_date).format("YYYY-MM-DD"),
      auto_book: data.auto_book,
      interest_calculate: data.interest_collection,
      bond_debenture_amortize: data.amortization,
    };

    autoBookCalculate(payload, {
      onSuccess: () => {
        setOpenSuccessBar(true);
        reset({
          auto_book: false,
          amortization: false,
          interest_collection: false,
        });
      },
      onError: (error: any) => {
        setOpenErrorBar(true);
        if (isAxiosError(error) && error.response) {
          const errorLog = error.response.data;
          setErrorMessage(
            errorLog.details
              ? errorLog.details
              : "An error occured while creating Auto Book entry."
          );
        }
      },
    });
  };

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={openSuccessBar}
        setSnackbarOpen={setOpenSuccessBar}
        message="Auto Booking calculated successfully."
      />
      <ErrorBar
        message={errorMessage}
        snackbarOpen={openErrorBar}
        setSnackbarOpen={setOpenErrorBar}
      />

      <Box component="form" onSubmit={handleSubmit(handleAutoBookCalculate)}>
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
            Calculation Details
          </Typography>
        </Box>

        <Box sx={{ width: "220px", my: 2 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ width: "100%" }}>
              <TypographyLabel title="Auto Booking Date" />

              <Controller
                name="transaction_date"
                control={control}
                render={({ field }) => (
                  <MobileDatePicker
                    {...field}
                    maxDate={dayjs()}
                    minDate={dayjs(
                      dayCloseNAVDate
                        ? DateFormatterDays.format(dayCloseNAVDate.toString())
                        : allotmentDate
                    )}
                    format="YYYY-MM-DD"
                    slotProps={{
                      textField: {
                        size: "small",
                        placeholder: "YYYY-MM-DD",
                        InputProps: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <CalendarMonth />
                            </InputAdornment>
                          ),
                        },
                      },
                    }}
                    sx={{
                      width: "100%",
                      "& .MuiSvgIcon-root": {
                        width: "18px",
                        height: "18px",
                      },
                    }}
                  />
                )}
              />
            </Box>
          </LocalizationProvider>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column" }}>
          {autoBookListByDate?.responseData?.aof_enabled && (
            <Controller
              name="auto_book"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  {...field}
                  control={<Checkbox />}
                  label="Annual Operating Fees"
                  disabled={isAOFEnabled}
                  sx={{
                    "& .Mui-checked": {
                      color: theme.palette.primary.main,
                    },
                  }}
                />
              )}
            />
          )}
          {autoBookListByDate?.responseData?.dib_enabled && (
            <Controller
              name="interest_collection"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  {...field}
                  control={<Checkbox />}
                  label="Daily Interest Booking"
                  disabled={isDIBEnabled}
                  sx={{
                    "& .Mui-checked": {
                      color: theme.palette.primary.main,
                    },
                  }}
                />
              )}
            />
          )}
          {autoBookListByDate?.responseData?.dbda_enabled && (
            <Controller
              name="amortization"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  {...field}
                  control={<Checkbox />}
                  label="Daily Bond & Debenture Amortization"
                  disabled={isDBDAEnabled}
                  sx={{
                    "& .Mui-checked": {
                      color: theme.palette.primary.main,
                    },
                  }}
                />
              )}
            />
          )}
        </Box>
        {(!isAOFEnabled || !isDIBEnabled || !isDBDAEnabled) && (
          <RoundedButton
            title1="Auto Book"
            disable={isAOFEnabled && isDIBEnabled && isDBDAEnabled}
          />
        )}
      </Box>
    </React.Fragment>
  );
};

export default AutoBooking;

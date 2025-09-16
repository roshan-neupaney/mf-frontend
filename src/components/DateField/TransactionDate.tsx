import dayjs from "dayjs";
import { Controller } from "react-hook-form";
import { useGlobalStore } from "store/GlobalStore";
import { Box, InputAdornment } from "@mui/material";
import { CalendarMonth } from "@mui/icons-material";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";

interface DateFieldProps {
  dateLabel1: string;
  control?: any;
}

const TransactionDateField = ({ dateLabel1, control }: DateFieldProps) => {
  const allotmentDate = dayjs(useGlobalStore((state) => state.allotmentDate));
  const dayCloseNAVDate = dayjs(useGlobalStore((state) => state.dayCloseDate));

  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate.toString());

  return (
    <Box sx={{ display: "flex", flexDirection: "row" }}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ width: "100%" }}>
          <TypographyLabel title={dateLabel1} />

          <Controller
            name="transaction_date"
            control={control}
            render={({ field }) => (
              <MobileDatePicker
                {...field}
                maxDate={dayjs()}
                minDate={dayjs(
                  dayCloseNAVDate ? MinDaycloseDate : allotmentDate
                )}
                format="YYYY-MM-DD"
                value={field.value ? dayjs(field.value) : null}
                onChange={(newValue) => {
                  field.onChange(newValue);
                }}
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
  );
};

export default TransactionDateField;

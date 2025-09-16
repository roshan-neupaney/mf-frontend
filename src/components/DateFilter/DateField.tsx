import dayjs from "dayjs";
import { Box } from "@mui/material";
import { Controller } from "react-hook-form";
import { useGlobalStore } from "store/GlobalStore";
import TypographyLabel from "../InputLabel/TypographyLabel";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";

interface DateFieldProps {
  dateLabel1: string;
  dateLabel2?: string;
  control?: any;
  maxDateValue?: any;
  minDateValue?: any;
  isMinDate?: boolean;
}

const DateField = ({
  dateLabel1,
  dateLabel2,
  control,
  minDateValue,
  isMinDate = false,
}: DateFieldProps) => {
  const FYEndDate = useGlobalStore((state) => state.FYEndDate);
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);

  return (
    <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ width: "50%" }}>
          <TypographyLabel title={dateLabel1} />
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <MobileDatePicker
                {...field}
                maxDate={dayjs(FYEndDate)}
                minDate={dayjs(
                  isMinDate
                    ? minDateValue
                    : FYStartDate
                    ? FYStartDate
                    : allotmentDate
                )}
                format="YYYY-MM-DD"
                slotProps={{ textField: { size: "small" } }}
                sx={{
                  width: "100%",
                  "& .MuiSvgIcon-root": {
                    width: "16px",
                    height: "16px",
                  },
                }}
              />
            )}
          />
        </Box>
        {dateLabel2 && (
          <Box sx={{ width: "50%" }}>
            <TypographyLabel title={dateLabel2} />
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <MobileDatePicker
                  {...field}
                  format="YYYY-MM-DD"
                  maxDate={dayjs(FYEndDate)}
                  minDate={dayjs(
                    isMinDate
                      ? minDateValue
                      : FYStartDate
                      ? FYStartDate
                      : allotmentDate
                  )}
                  slotProps={{ textField: { size: "small" } }}
                  sx={{
                    width: "100%",
                    "& .MuiSvgIcon-root": {
                      width: "16px",
                      height: "16px",
                    },
                  }}
                />
              )}
            />
          </Box>
        )}
      </LocalizationProvider>
    </Box>
  );
};

export default DateField;

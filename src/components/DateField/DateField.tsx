import dayjs from "dayjs";
import { Box } from "@mui/material";
import { Controller } from "react-hook-form";
import { useGlobalStore } from "store/GlobalStore";
import TypographyLabel from "./../InputLabel/TypographyLabel";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

interface DateFieldProps {
  dateLabel1: string;
  dateLabel2?: string;
  control?: any;
}

const DateField = ({ dateLabel1, dateLabel2, control }: DateFieldProps) => {
  const allotmentDate = dayjs(useGlobalStore((state) => state.allotmentDate));

  return (
    <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ width: "50%" }}>
          <TypographyLabel title={dateLabel1} />
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                {...field}
                minDate={allotmentDate}
                format="YYYY-MM-DD"
                slotProps={{
                  textField: {
                    size: "small",
                    sx: {
                      borderRadius: 2,
                      "& .MuiInputBase-root": {
                        borderRadius: 2,
                      },
                      "& fieldset": {
                        borderRadius: 2,
                      },
                    },
                  },
                }}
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
                <DatePicker
                  {...field}
                  format="YYYY-MM-DD"
                  minDate={allotmentDate}
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: {
                        borderRadius: 2,
                        "& .MuiInputBase-root": {
                          borderRadius: 2,
                        },
                        "& fieldset": {
                          borderRadius: 2,
                        },
                      },
                    },
                  }}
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

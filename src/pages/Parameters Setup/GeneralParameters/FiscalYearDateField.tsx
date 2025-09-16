import dayjs from "dayjs";
import { Box } from "@mui/material";
import { Controller } from "react-hook-form";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";
import { useGetFiscalYearList } from "services/GeneralParameters/GeneralParametersService";

interface FYDateFieldProps {
  startDateLabel: string;
  endDateLabel?: string;
  control?: any;
  maxDateValue?: any;
  isFiscalYear?: boolean;
}

const FiscalYearDateField = ({
  startDateLabel,
  endDateLabel,
  control,
  isFiscalYear,
}: FYDateFieldProps) => {
  const { data: fiscalYearData } = useGetFiscalYearList();
  const previousFiscalYearEnd =
    fiscalYearData && DateFormatterDays.format(fiscalYearData[0]?.end_date);

  return (
    <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ width: "50%" }}>
          <TypographyLabel title={startDateLabel} />
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => (
              <MobileDatePicker
                {...field}
                disabled={isFiscalYear}
                minDate={previousFiscalYearEnd && dayjs(previousFiscalYearEnd)}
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

        {endDateLabel && (
          <Box sx={{ width: "50%" }}>
            <TypographyLabel title={endDateLabel} />
            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <MobileDatePicker
                  {...field}
                  disabled={isFiscalYear}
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
        )}
      </LocalizationProvider>
    </Box>
  );
};

export default FiscalYearDateField;

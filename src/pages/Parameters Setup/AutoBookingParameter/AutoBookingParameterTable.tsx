import React from "react";
import dayjs, { Dayjs } from "dayjs";
import { Controller } from "react-hook-form";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Checkbox,
  FormGroup,
  FormControlLabel,
  InputAdornment,
  styled,
  Typography,
  Button,
  TableFooter,
  useTheme,
  Alert,
  CircularProgress,
} from "@mui/material";
import { useGlobalStore } from "store/GlobalStore";
import { CalendarMonth } from "@mui/icons-material";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";

const tableHeader = [
  {
    label: "S.N.",
    headerWidth: "5%",
  },
  {
    label: "Expenses Heading",
    headerWidth: "30%",
  },
  {
    label: "Amount",
    headerWidth: "20%",
  },
  {
    label: "Effective Date",
    headerWidth: "20%",
  },
  {
    label: "Booking Method",
    headerWidth: "15%",
  },
];

const DefTableCell = styled(TableCell)(() => ({
  padding: "8px",
}));

const expensesHeading = [
  { label: "ANNUAL SCHEME AUDIT FEE", value: "scheme_fee" },
  { label: "ANNUAL CDSC FEE", value: "cdsc_fee" },
  { label: "ANNUAL SOFTWARE CHARGE - CDSC", value: "software_fee" },
  { label: "ANNUAL LISTING FEE - NEPSE", value: "listing_fee" },
];

export interface IExpensesData {
  scheme_fee_amount: string;
  scheme_fee_effective_date: Dayjs | string;
  scheme_fee_m1: boolean;
  scheme_fee_m2: boolean;

  cdsc_fee_amount: string;
  cdsc_fee_effective_date: Dayjs | string;
  cdsc_fee_m1: boolean;
  cdsc_fee_m2: boolean;

  software_fee_amount: string;
  software_fee_effective_date: Dayjs | string;
  software_fee_m1: boolean;
  software_fee_m2: boolean;

  listing_fee_amount: string;
  listing_fee_effective_date: Dayjs | string;
  listing_fee_m1: boolean;
  listing_fee_m2: boolean;
  transaction_date: Dayjs | string;
  auto_booking_date: string;
}

interface AutoBookingTableProps {
  control: any;
  watchData?: any;
  isLoading: boolean;
  tableData: IExpensesData;
  handleUpdate: any;
}

const AutoBookingParameterTable = ({
  control,
  tableData,
  watchData,
  isLoading,
  handleUpdate,
}: AutoBookingTableProps) => {
  const theme = useTheme();
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);
  const allotmentDate = dayjs(useGlobalStore((state) => state.allotmentDate));

  const isM1Checked = expensesHeading.map((item) =>
    watchData(`${item.value}_m1`)
  );
  const isM2Checked = expensesHeading.map((item) =>
    watchData(`${item.value}_m2`)
  );

  console.log("object", isM1Checked[0]);

  return (
    <React.Fragment>
      <Box sx={{ 
        // width: { sm: "100%", md: "110%", lg: "160%", xl: "120%" }
         }}>
        <Table>
          <TableHead>
            <TableRow>
              {tableHeader.map((items) => (
                <TableCell
                  key={items.label}
                  sx={{
                    fontSize: "14px",
                    fontWeight: 600,
                    width: items.headerWidth,
                    padding: "8px",
                    textAlign: "left",
                  }}
                >
                  {items.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {expensesHeading.map((items, index) => (
              <TableRow
                sx={{ backgroundColor: index % 2 !== 0 ? "#f5f5f5" : "" }}
              >
                <DefTableCell>{index + 1}</DefTableCell>
                <DefTableCell>{items.label}</DefTableCell>
                <DefTableCell>
                  <Controller
                    name={`${items.value}_amount` as keyof IExpensesData}
                    control={control}
                    defaultValue={""}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        size="small"
                        disabled={
                          !!tableData[`${items.value}_amount`] &&
                          !!tableData.auto_booking_date
                        }
                        sx={{ backgroundColor: "#fff" }}
                        inputProps={{ style: { textAlign: "right" } }}
                      />
                    )}
                  />
                </DefTableCell>
                <DefTableCell>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name={
                        `${items.value}_effective_date` as keyof IExpensesData
                      }
                      control={control}
                      render={({ field }) => (
                        <MobileDatePicker
                          {...field}
                          minDate={dayjs(
                            dayCloseNAVDate
                              ? DateFormatterDays.format(dayCloseNAVDate)
                              : allotmentDate
                          )}
                          disabled={
                            !!tableData[`${items.value}_amount`] &&
                            !!tableData[`${items.value}_effective_date`] &&
                            !!tableData.auto_booking_date
                          }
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
                            backgroundColor: "#fff",
                            "& .MuiSvgIcon-root": {
                              width: "18px",
                              height: "18px",
                            },
                          }}
                        />
                      )}
                    />
                  </LocalizationProvider>
                </DefTableCell>
                <DefTableCell>
                  <FormGroup
                    sx={{
                      display: "flex",
                      flexDirection: "row",
                      width: "100%",
                      padding: "0px 4px",
                    }}
                  >
                    <Controller
                      name={`${items.value}_m1` as keyof IExpensesData}
                      control={control}
                      defaultValue={false}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              sx={{ "& .MuiSvgIcon-root": { fontSize: 18 } }}
                              {...field}
                              checked={!!field.value}
                              disabled={
                                !!isM2Checked[index] ||
                                (!!tableData[`${items.value}_m1`] &&
                                  !!tableData.auto_booking_date)
                              }
                            />
                          }
                          label={<Typography variant="body2">M1</Typography>}
                          labelPlacement="end"
                        />
                      )}
                    />

                    <Controller
                      name={`${items.value}_m2` as keyof IExpensesData}
                      control={control}
                      defaultValue={false}
                      render={({ field }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              sx={{ "& .MuiSvgIcon-root": { fontSize: 18 } }}
                              {...field}
                              checked={!!field.value}
                              disabled={
                                !!isM1Checked[index] ||
                                (!!tableData[`${items.value}_m2`] &&
                                  !!tableData.auto_booking_date)
                              }
                            />
                          }
                          label={<Typography variant="body2">M2</Typography>}
                          labelPlacement="end"
                        />
                      )}
                    />
                  </FormGroup>
                </DefTableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell
                colSpan={3}
                sx={{
                  fontSize: "14px",
                  fontWeight: 600,
                  padding: "8px",
                  textAlign: "left",
                  borderBottom: "none",
                }}
              >
                <Box>
                  <Alert
                    severity="info"
                    sx={{
                      borderRadius: "48px",
                      color: theme.palette.secondary.darkGrey,
                      backgroundColor: theme.palette.primary.light,
                      width: "max-content",
                      "& .MuiAlert-icon": {
                        color: "#616161",
                      },
                    }}
                  >
                    Note: <strong>M1</strong>: Up-to Fiscal Year End,{" "}
                    <strong>M2</strong>: For 365 Days
                  </Alert>
                </Box>
              </TableCell>
              <TableCell
                colSpan={2}
                sx={{
                  fontSize: "14px",
                  fontWeight: 600,
                  padding: "8px",
                  textAlign: "left",
                  borderBottom: "none",
                }}
              >
                <Box justifySelf="flex-end">
                  <Button
                    variant="contained"
                    sx={{
                      textTransform: "none",
                      borderRadius: "100px",
                      backgroundColor: theme.palette.secondary.main,
                      "&:hover": {
                        bgcolor: theme.palette.primary.main,
                      },
                      "&:disabled": {
                        backgroundColor: theme.palette.primary.darkColor,
                      },
                    }}
                    onClick={handleUpdate}
                    disabled={isLoading}
                  >
                    Update Fees
                    {isLoading && (
                      <CircularProgress
                        size={20}
                        sx={{ ml: 1, color: theme.palette.primary.main }}
                      />
                    )}
                  </Button>
                </Box>
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </Box>
    </React.Fragment>
  );
};

export default AutoBookingParameterTable;

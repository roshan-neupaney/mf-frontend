import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Empty } from "antd";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Box,
  CircularProgress,
  TableCell,
  TableCellProps,
  TableRow,
  Typography,
  styled,
  useTheme,
} from "@mui/material";
import DateFormatter from "utils/DateFormatter";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import TrialBalancetable from "components/Table/TrialBalanceTable";
import ExportButtonWithOptions from "components/Button/ExportButtonWithOption";
import { TrialBalanceColumns } from "constants/Reporting/TrialBalanceTableHeader";

import { useGetTrialBalance } from "services/Reporting/TrialBalance/TrialBalanceServices";
import { useGetStartEndDate } from "services/Reporting/IncomeStatement/IncomeStatementServices";

const DefTableCell = styled(TableCell)<TableCellProps>(({ theme }) => ({
  height: "2.5rem",
  padding: "0rem",
  lineHeight: 1.5,
  fontFamily: "inherit",
  fontSize: "14px",
  borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
  borderTop: `1px solid ${theme.palette.secondary.lightGrey}`,
}));

const MuiTypographyHead = styled(Typography)(({ theme }) => ({
  fontSize: "14px",
  fontWeight: 500,
  textAlign: "right",
  paddingRight: "1rem",
  color: theme.palette.secondary[700],
}));

const Row = ({ detailData }) => {
  return (
    <>
      {detailData.map((items) => (
        <TableRow>
          <DefTableCell>
            <Link
              to={`/ledger/${items.code}/transaction`}
              style={{ textDecoration: "none" }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 500,
                  textAlign: "left",
                  paddingLeft: 2,
                  color: "#2f84d3",
                }}
              >
                {items.code} {items.ledger_name}
              </Typography>
            </Link>
          </DefTableCell>

          <DefTableCell>
            <MuiTypographyHead>
              {Number(items?.opening_balance_dr?.toFixed(2)).toLocaleString()}
            </MuiTypographyHead>
          </DefTableCell>

          <DefTableCell>
            <MuiTypographyHead>
              {Number(items?.opening_balance_cr?.toFixed(2)).toLocaleString()}
            </MuiTypographyHead>
          </DefTableCell>

          <DefTableCell>
            <MuiTypographyHead>
              {Number(items?.debit_sum?.toFixed(2)).toLocaleString()}
            </MuiTypographyHead>
          </DefTableCell>

          <DefTableCell>
            <MuiTypographyHead>
              {Number(items?.credit_sum?.toFixed(2)).toLocaleString()}
            </MuiTypographyHead>
          </DefTableCell>

          <DefTableCell>
            <MuiTypographyHead>
              {Number(items?.closing_balance_dr?.toFixed(2)).toLocaleString()}
            </MuiTypographyHead>
          </DefTableCell>

          <DefTableCell>
            <MuiTypographyHead>
              {Number(items?.closing_balance_cr?.toFixed(2)).toLocaleString()}
            </MuiTypographyHead>
          </DefTableCell>
        </TableRow>
      ))}
    </>
  );
};

export default function TrialBalance() {
  const theme = useTheme();
  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const { control, handleSubmit, reset, setValue } = useForm({});

  const [minDate, setMinDate] = useState<string>("");
  const [maxDate, setMaxDate] = useState<string>("");
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  // const [view, setView] = useState<string>("detailed_view");
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: startEndDate, isSuccess: startEndDateSuccess } =
    useGetStartEndDate();

  const {
    data: trialBalanceData,
    error: TrialBalanceError,
    refetch,
    isLoading,
  } = useGetTrialBalance(
    searchData?.from_date === "" ? minDate : searchData?.from_date,
    searchData?.to_date === "" ? maxDate : searchData?.to_date
  );

  // const handleViewChange = (event) => {
  //   const selectedView = event.target.value;
  //   setView(selectedView);
  // };

  useEffect(() => {
    if (startEndDateSuccess) {
      setMinDate(startEndDate?.responseData?.from_date);
      setMaxDate(startEndDate?.responseData?.to_date);
      setValue("startDate", dayjs(startEndDate?.responseData?.from_date));
      setValue("endDate", dayjs(startEndDate?.responseData?.to_date));
    }
  }, [startEndDate, startEndDateSuccess]);

  const handleLoad = (data) => {
    if (data?.startDate && data?.endDate) {
      const fromDate = new Date(data?.startDate);
      const toDate = new Date(data?.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      if (formattedFromDate && formattedToDate) {
        setSearchData({
          from_date: formattedFromDate,
          to_date: formattedToDate,
        });
      }
    } else {
      setErrorMsgs("Both start and end dates must be selected.");
      setSnackbarErrorOpen(true);
    }
  };

  useEffect(() => {
    if (TrialBalanceError) {
      if (isAxiosError(TrialBalanceError)) {
        setErrorMsgs(TrialBalanceError?.response?.data?.details);
      } else {
        setErrorMsgs("An unexpected error occurred.");
      }
      setSnackbarErrorOpen(true);
    }
  }, [TrialBalanceError]);

  // const totalOpeningBalanceDr =
  //   trialBalanceData &&
  //   trialBalanceData?.responseData?.reduce((total, item) => {
  //     return (
  //       total +
  //       item?.transactions?.reduce(
  //         (acc, value) => acc + value.opening_balance_dr,
  //         0
  //       )
  //     );
  //   }, 0);

  // const totalOpeningBalanceCr =
  //   trialBalanceData &&
  //   trialBalanceData?.responseData?.reduce((total, item) => {
  //     return (
  //       total +
  //       item?.transactions?.reduce(
  //         (acc, value) => acc + value.opening_balance_cr,
  //         0
  //       )
  //     );
  //   }, 0);

  // const totalDebitSum =
  //   trialBalanceData &&
  //   trialBalanceData?.responseData?.reduce((total, item) => {
  //     return (
  //       total +
  //       item?.transactions?.reduce((acc, value) => acc + value.debit_sum, 0)
  //     );
  //   }, 0);

  // const totalCreditSum =
  //   trialBalanceData &&
  //   trialBalanceData?.responseData?.reduce((total, item) => {
  //     return (
  //       total +
  //       item?.transactions?.reduce((acc, value) => acc + value.credit_sum, 0)
  //     );
  //   }, 0);

  // const totalClosingBalanceDr =
  //   trialBalanceData &&
  //   trialBalanceData?.responseData?.reduce((total, item) => {
  //     return (
  //       total +
  //       item?.transactions?.reduce(
  //         (acc, value) => acc + value.closing_balance_dr,
  //         0
  //       )
  //     );
  //   }, 0);

  // const totalClosingBalanceCr =
  //   trialBalanceData &&
  //   trialBalanceData?.responseData?.reduce((total, item) => {
  //     return (
  //       total +
  //       item?.transactions?.reduce(
  //         (acc, value) => acc + value.closing_balance_cr,
  //         0
  //       )
  //     );
  //   }, 0);

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
    reset();
    refetch();
  };

  return (
    <>
      <React.Fragment>
        <Box sx={{ mt: 2 }}>
          <ErrorBar
            snackbarOpen={snackbarErrorOpen}
            setSnackbarOpen={setSnackbarErrorOpen}
            message={errorMsgs}
          />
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
            Entries
          </Typography>

          <Box sx={{ mt: 2, mb: 2 }}>
            <Box
              component="form"
              onSubmit={handleSubmit(handleLoad)}
              sx={{
                display: "flex",
                gap: 3,
                alignItems: "end",
                justifyContent: "space-between",
              }}
            >
              <Box sx={{ display: "flex", gap: 2, alignItems: "end" }}>
                <DateField
                  control={control}
                  dateLabel1="Start Date"
                  dateLabel2="End Date"
                  isMinDate={true}
                  maxDateValue={maxDate}
                  minDateValue={minDate}
                />
                <RoundedButton
                  title1="Load"
                  onClick1={handleSubmit(handleLoad)}
                  loading={isLoading}
                />
              </Box>

              <ExportButtonWithOptions
                baseURL={`${BASE_URL}/accounting/api/v1/reporting/trial-balance/`}
                moduleName="Trial_Balance"
                startDate={
                  searchData?.from_date !== "" ? searchData?.from_date : minDate
                }
                endDate={
                  searchData?.to_date !== "" ? searchData?.to_date : maxDate
                }
                filesType={[
                  { label: "CSV", value: "csv" },
                  { label: "PDF", value: "pdf" },
                ]}
              />
            </Box>
          </Box>

          {/* <FormControl size="small" sx={{ width: { sm: "40%", md: "30%" } }}>
            <Select
              labelId="securities-select-label"
              id="securities-select"
              value={view}
              onChange={handleViewChange}
              startAdornment={<TuneIcon />}
              variant="outlined"
              sx={{
                mt: 1,
                borderBlockColor: "white",
                borderRadius: "24px",
                backgroundColor: theme.palette.primary.light,
                "& .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
                "& .MuiOutlinedInput-input": {
                  ml: "6px",
                },
              }}
            >
              <MenuItem value="summary_view">Summary View</MenuItem>
              <MenuItem value="detailed_view">Detailed View</MenuItem>
            </Select>
          </FormControl> */}

          <Box
            sx={{
              mt: 3,
            }}
          >
            {isLoading ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "500px",
                }}
              >
                <CircularProgress />
              </Box>
            ) : trialBalanceData?.responseData?.length > 0 ? (
              // view === "summary_view" && (
              //   <Table>
              //     <TableHead>
              //       <TableRow>
              //         <TableCell
              //           sx={{
              //             borderBottom: "none",
              //             borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
              //             "& .MuiTableCell-root": {
              //               padding: 0,
              //             },
              //           }}
              //         ></TableCell>
              //         <TableCell
              //           colSpan={2}
              //           sx={{
              //             borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
              //             textAlign: "center",
              //             padding: "0rem",
              //           }}
              //         >
              //           Opening Balance (NPR)
              //         </TableCell>
              //         <TableCell
              //           colSpan={2}
              //           sx={{
              //             borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
              //             textAlign: "center",
              //             padding: "0rem",
              //           }}
              //         >
              //           Transaction (NPR)
              //         </TableCell>
              //         <TableCell
              //           colSpan={2}
              //           sx={{
              //             borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
              //             textAlign: "center",
              //             padding: "0rem",
              //           }}
              //         >
              //           Closing Balance (NPR)
              //         </TableCell>
              //       </TableRow>
              //       <TableRow>
              //         {columns.map((column, index) => (
              //           <TableCell
              //             key={index}
              //             sx={{
              //               padding: "8px",
              //               width: column.width,
              //               fontSize: "14px",
              //               textAlign: index === 0 ? "left" : "center",
              //               borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
              //             }}
              //           >
              //             {column.label}
              //           </TableCell>
              //         ))}
              //       </TableRow>
              //     </TableHead>

              //     <TableBody>
              //       {trialBalanceData?.responseData?.map((row) => {
              //         return (
              //           <Row
              //             detailData={row?.transactions ?? []}
              //             // open={rowDetails[row?.acc_code]}
              //             // handleToggle={handleToggle}
              //           />
              //         );
              //       })}
              //     </TableBody>

              //     <TableFooter>
              //       <DefTableCell>
              //         <Typography
              //           sx={{
              //             fontSize: "14px",
              //             fontWeight: 700,
              //             textAlign: "left",
              //             paddingLeft: 2,
              //           }}
              //         >
              //           Total
              //         </Typography>
              //       </DefTableCell>
              //       <DefTableCell>
              //         <Typography
              //           sx={{
              //             fontSize: "14px",
              //             fontWeight: 700,
              //             textAlign: "right",
              //             paddingRight: 2,
              //           }}
              //         >
              //           {Number(
              //             totalOpeningBalanceDr.toFixed(2)
              //           ).toLocaleString()}
              //         </Typography>
              //       </DefTableCell>
              //       <DefTableCell>
              //         <Typography
              //           sx={{
              //             fontSize: "14px",
              //             fontWeight: 700,
              //             textAlign: "right",
              //             paddingRight: 2,
              //           }}
              //         >
              //           {Number(
              //             totalOpeningBalanceCr.toFixed(2)
              //           ).toLocaleString()}
              //         </Typography>
              //       </DefTableCell>
              //       <DefTableCell>
              //         <Typography
              //           sx={{
              //             fontSize: "14px",
              //             fontWeight: 700,
              //             textAlign: "right",
              //             paddingRight: 2,
              //           }}
              //         >
              //           {Number(totalDebitSum.toFixed(2)).toLocaleString()}
              //         </Typography>
              //       </DefTableCell>
              //       <DefTableCell>
              //         <Typography
              //           sx={{
              //             fontSize: "14px",
              //             fontWeight: 700,
              //             textAlign: "right",
              //             paddingRight: 2,
              //           }}
              //         >
              //           {Number(totalCreditSum.toFixed(2)).toLocaleString()}
              //         </Typography>
              //       </DefTableCell>
              //       <DefTableCell>
              //         <Typography
              //           sx={{
              //             fontSize: "14px",
              //             fontWeight: 700,
              //             textAlign: "right",
              //             paddingRight: 2,
              //           }}
              //         >
              //           {Number(
              //             totalClosingBalanceDr.toFixed(2)
              //           ).toLocaleString()}
              //         </Typography>
              //       </DefTableCell>
              //       <DefTableCell>
              //         <Typography
              //           sx={{
              //             fontSize: "14px",
              //             fontWeight: 700,
              //             textAlign: "right",
              //             paddingRight: 2,
              //           }}
              //         >
              //           {Number(
              //             totalClosingBalanceCr.toFixed(2)
              //           ).toLocaleString()}
              //         </Typography>
              //       </DefTableCell>
              //     </TableFooter>
              //   </Table>
              // ) :
              <TrialBalancetable
                data={trialBalanceData?.responseData ?? []}
                columns={TrialBalanceColumns}
              />
            ) : (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  mt: 5,
                }}
              >
                <Empty
                  imageStyle={{ height: 150, width: 150 }}
                  description="No Data Available"
                />
                <Typography
                  onClick={handleReset}
                  sx={{
                    color: theme.palette.primary.main,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Reset Filters
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </React.Fragment>
    </>
  );
}

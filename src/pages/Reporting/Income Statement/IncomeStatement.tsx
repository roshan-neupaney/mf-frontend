import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableCellProps,
  TableRow,
  styled,
  useTheme,
  Collapse,
  IconButton,
  Typography,
} from "@mui/material";
import { Empty } from "antd";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";

import DateFormatter from "utils/DateFormatter";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import {
  useGetIncomeExpenseStatement,
  useGetStartEndDate,
} from "services/Reporting/IncomeStatement/IncomeStatementServices";
import ExportButtonWithOptions from "components/Button/ExportButtonWithOption";

const DefTableCell = styled(TableCell)<TableCellProps>(({ theme }) => ({
  fontWeight: 600,
  fontSize: "1rem",
  lineHeight: 1.5,
  padding: "8px",
  fontFamily: "inherit",
  color: theme.palette.secondary[700],

  "&.MuiTableCell-root:last-child": {
    borderRight: "none",
    borderBottom: "none",
  },
}));

export default function IncomeStatement() {
  const theme = useTheme();
  const BASE_URL = import.meta.env.VITE_BASE_URL;
  const { handleSubmit, control, reset, setValue } = useForm({});

  const [minDate, setMinDate] = useState<string>("");
  const [maxDate, setMaxDate] = useState<string>("");
  const [expandedRows, setExpandedRows] = useState({});
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [expandedMainCategories, setExpandedMainCategories] = useState<{
    [key: string]: boolean;
  }>({
    income: true,
    expenses: true,
  });

  const [searchData, setSearchData] = useState<{
    [key: string]: string;
  }>({
    from_date: "",
    to_date: "",
  });

  const { data: startEndDate, isSuccess: startEndDateSuccess } =
    useGetStartEndDate();

  const {
    data: incomeExpenseData,
    refetch,
    isLoading,
  } = useGetIncomeExpenseStatement(
    searchData?.from_date !== "" ? searchData?.from_date : minDate,
    searchData?.to_date !== "" ? searchData?.to_date : maxDate
  );

  useEffect(() => {
    if (startEndDateSuccess) {
      setMinDate(startEndDate?.responseData?.from_date);
      setMaxDate(startEndDate?.responseData?.to_date);
      setValue("startDate", dayjs(startEndDate?.responseData?.from_date));
      setValue("endDate", dayjs(startEndDate?.responseData?.to_date));
    }
  }, [startEndDate, startEndDateSuccess]);

  const IncomeExpenseData =
    incomeExpenseData && incomeExpenseData?.responseData;

  const incomeData = IncomeExpenseData?.[0]?.income || [];
  const expensesData = IncomeExpenseData?.[1]?.expenses || [];

  const handleRowClick = (index) => {
    setExpandedRows((prevExpandedRows) => ({
      ...prevExpandedRows,
      [index]: !prevExpandedRows[index],
    }));
  };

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

  const handleMainCategoryClick = (category) => {
    setExpandedMainCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const TotalIncome =
    incomeExpenseData && incomeExpenseData?.meta[0]?.total_income;
  const TotalExpenses =
    incomeExpenseData && incomeExpenseData?.meta[0]?.total_expenses;
  const NetIncome = incomeExpenseData && incomeExpenseData?.meta[0]?.net_income;

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
    reset();
    refetch();
  };

  return (
    <React.Fragment>
      {snackbarErrorOpen && (
        <ErrorBar
          message={errorMsgs}
          snackbarOpen={snackbarErrorOpen}
          setSnackbarOpen={setSnackbarErrorOpen}
        />
      )}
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
            mt: 2,
            mb: 2,
          }}
        >
          Report Filters
        </Typography>
      </Box>
      <Box
        component="form"
        sx={{
            width: { sm: "100%", md: "85%", lg: "75%", xl: "75%" },
          display: "flex",
          justifyContent: "space-between",
          // gap: 2,
          // marginTop: 2,
          alignItems: "end",
        }}
      >
        <Box sx={{ display: "flex", gap: 1, alignItems: "end" }}>
        <DateField
          control={control}
          dateLabel1="Start Date"
          dateLabel2="End Date"
          isMinDate={true}
          minDateValue={minDate}
          maxDateValue={maxDate}
        />
        
          <RoundedButton
            title1="Load"
            onClick1={handleSubmit(handleLoad)}
            loading={isLoading}
          />
          </Box>

          <Box sx={{}}>
           <ExportButtonWithOptions 
              baseURL={`${BASE_URL}/accounting/api/v1/reporting/net-income-expenses/`}
              moduleName="Income Statement"
              startDate={searchData?.from_date !== "" ? searchData?.from_date : minDate}
              endDate={searchData?.to_date !== "" ? searchData?.to_date : maxDate}
              filesType={[
                  { label: "CSV", value: "csv" },
                  { label: "PDF", value: "pdf" },
                ]}
              />
          </Box>
        
      </Box>

      <Box sx={{ margin: 0, padding: 0, mt: 3 }}>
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
              // mt: 2,
              // mb: 2,
            }}
          >
            Income Statement
          </Typography>
        </Box>
        <Box
          sx={{
            width: { sm: "100%", md: "85%", lg: "75%", xl: "75%" },
          }}
        >
          {/* <Box sx={{ display: "flex", flexDirection: "row-reverse", mb: 2 }}>
            <DownloadButton sx={{ justifyContent: "flex-end" }} onClick={handleDownloadExcel} />
          </Box> */}

          {IncomeExpenseData?.length > 0 ? (
            <Table>
              <TableBody>
                {["Income", "Expenses"].map((category) => (
                  <React.Fragment key={category}>
                    <TableRow>
                      <DefTableCell
                        sx={{
                          textAlign: "left",
                          borderBottom: "none",
                          color: theme.palette.secondary[1000],
                          width: "95%",
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        {category}
                        <IconButton
                          size="medium"
                          onClick={() =>
                            handleMainCategoryClick(category.toLowerCase())
                          }
                        >
                          {expandedMainCategories[category.toLowerCase()] ? (
                            <KeyboardArrowUp />
                          ) : (
                            <KeyboardArrowDown />
                          )}
                        </IconButton>
                      </DefTableCell>
                      <DefTableCell
                        sx={{
                          textAlign: "right",
                          borderBottom: "none",
                          color: theme.palette.secondary[1000],
                        }}
                      >
                        {category === "Income"
                          ? Number(TotalIncome?.toFixed(2)).toLocaleString(
                              undefined,
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )
                          : Number(TotalExpenses?.toFixed(2)).toLocaleString(
                              undefined,
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}
                      </DefTableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={2} style={{ padding: 0 }}>
                        <Collapse
                          in={expandedMainCategories[category.toLowerCase()]}
                          timeout="auto"
                          unmountOnExit
                        >
                          <Box>
                            <Table size="small" aria-label="sub-data">
                              <TableBody>
                                {(category === "Income"
                                  ? incomeData
                                  : expensesData
                                )?.map((row, rowIndex) => (
                                  <React.Fragment key={rowIndex}>
                                    <TableRow>
                                      <DefTableCell
                                        sx={{
                                          width: "15%",
                                          textAlign: "left",
                                          borderBottom: "none",
                                          fontSize: "14px",
                                        }}
                                      >
                                        {row?.ledger_code}
                                      </DefTableCell>
                                      <DefTableCell
                                        sx={{
                                          borderBottom: "none",
                                          width: "60%",
                                          display: "flex",
                                          flexDirection: "row",
                                          alignItems: "center",
                                          justifyContent: "space-between",
                                          fontSize: "14px",
                                        }}
                                      >
                                        {row?.ledger_head}
                                        <IconButton
                                          size="medium"
                                          onClick={() =>
                                            handleRowClick(
                                              `${category.toLowerCase()}-${rowIndex}`
                                            )
                                          }
                                        >
                                          {expandedRows[
                                            `${category.toLowerCase()}-${rowIndex}`
                                          ] ? (
                                            <KeyboardArrowUp />
                                          ) : (
                                            <KeyboardArrowDown />
                                          )}
                                        </IconButton>
                                      </DefTableCell>
                                      <DefTableCell
                                        sx={{
                                          borderBottom: "none",
                                          textAlign: "right",
                                          fontSize: "14px",
                                        }}
                                      >
                                        {row?.total_amount?.toLocaleString(
                                          undefined,
                                          {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                          }
                                        )}
                                      </DefTableCell>
                                    </TableRow>
                                    {row?.txn?.map((item) => (
                                      <TableRow key={item.sub_ledger_code}>
                                        <TableCell
                                          colSpan={3}
                                          sx={{
                                            padding: 0,
                                            borderBottom: "none",
                                          }}
                                        >
                                          <Collapse
                                            in={
                                              expandedRows[
                                                `${category.toLowerCase()}-${rowIndex}`
                                              ]
                                            }
                                            timeout="auto"
                                            unmountOnExit
                                          >
                                            <Box>
                                              <Table
                                                size="small"
                                                aria-label="sub-data"
                                              >
                                                <TableBody>
                                                  <TableRow
                                                    sx={{
                                                      borderBottom: "none",
                                                    }}
                                                  >
                                                    <DefTableCell
                                                      sx={{
                                                        textAlign: "right",
                                                        borderBottom: "none",
                                                        width: "15%",
                                                        fontWeight: 400,
                                                        fontSize: "14px",
                                                        color: "#2f84d3",
                                                      }}
                                                    >
                                                      {item.sub_ledger_code}
                                                    </DefTableCell>
                                                    <DefTableCell
                                                      sx={{
                                                        paddingLeft: 4,
                                                        textAlign: "left",
                                                        borderBottom: "none",
                                                        fontWeight: 400,
                                                      }}
                                                    >
                                                      <Link
                                                        to={`/sub-ledger/${item.sub_ledger_code}/transaction`}
                                                        style={{
                                                          color: "#2f84d3",
                                                          textDecoration:
                                                            "none",
                                                          fontSize: "14px",
                                                          fontWeight: 400,
                                                        }}
                                                      >
                                                        {item.sub_ledger_head}
                                                      </Link>
                                                    </DefTableCell>
                                                    <DefTableCell
                                                      sx={{
                                                        textAlign: "right",
                                                        borderBottom: "none",
                                                        fontWeight: 400,
                                                        fontSize: "14px",
                                                        color: "#2f84d3",
                                                      }}
                                                    >
                                                      {item?.amount?.toLocaleString(
                                                        undefined,
                                                        {
                                                          minimumFractionDigits: 2,
                                                          maximumFractionDigits: 2,
                                                        }
                                                      )}
                                                    </DefTableCell>
                                                  </TableRow>
                                                </TableBody>
                                              </Table>
                                            </Box>
                                          </Collapse>
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </React.Fragment>
                                ))}
                              </TableBody>
                            </Table>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment>
                ))}
                <TableRow>
                  <DefTableCell
                    sx={{
                      textAlign: "left",
                      borderBottom: "none",
                      color: theme.palette.secondary[1000],
                    }}
                  >
                    Net Income
                  </DefTableCell>
                  <DefTableCell
                    sx={{
                      borderBottom: "none",
                      textAlign: "right",
                      color: theme.palette.secondary[1000],
                    }}
                  >
                    {Number(NetIncome?.toFixed(2)).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </DefTableCell>
                </TableRow>
              </TableBody>
            </Table>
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
  );
}

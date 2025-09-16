import React, { useState } from "react";
import dayjs from "dayjs";
import { Link } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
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
  CircularProgress,
  Typography,
} from "@mui/material";
import { Empty } from "antd";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import RoundedButton from "components/Button/Button";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { useGetBalanceSheet } from "services/Reporting/BalanceSheet/BalanceSheetServices";
import { useGetStartEndDate } from "services/Reporting/IncomeStatement/IncomeStatementServices";
import ExportButtonWithOptions from "components/Button/ExportButtonWithOption";

const DefTableCell = styled(TableCell)<TableCellProps>(({ theme }) => ({
  fontWeight: 600,
  fontSize: "16px",
  textAlign: "left",
  padding: "8px",
  lineHeight: 1.5,
  color: theme.palette.secondary[700],
  borderBottom: `1px solid ${theme.palette.secondary.lightGrey}`,
}));

export default function BalanceSheet() {
  const theme = useTheme();
  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const [toDate, setToDate] = useState<string>("");
  const [expandedRows, setExpandedRows] = useState({});
  const [expandedMainCategories, setExpandedMainCategories] = useState<{
    [key: string]: boolean;
  }>({
    assets: true,
    liabilities: true,
    equity: true,
  });

  const { data: startEndDate } = useGetStartEndDate();

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      to_date: dayjs(startEndDate && startEndDate?.responseData?.to_date),
    },
  });

  const {
    data: BalanceSheetDataDetails,
    isLoading,
    refetch,
  } = useGetBalanceSheet(toDate);

  const BalanceSheetData =
    (BalanceSheetDataDetails && BalanceSheetDataDetails?.responseData) || [];

  const handleRowClick = (index) => {
    setExpandedRows((prevExpandedRows) => ({
      ...prevExpandedRows,
      [index]: !prevExpandedRows[index],
    }));
  };

  const GenerateSheet = (data) => {
    if (data.to_date) {
      setToDate(dayjs(data.to_date).format("YYYY-MM-DD"));
    }
  };

  const handleMainCategoryClick = (category) => {
    setExpandedMainCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const TotalAssets =
    BalanceSheetDataDetails && BalanceSheetDataDetails?.meta[0]?.total_assets;
  const TotalLiabilities =
    BalanceSheetData && BalanceSheetDataDetails?.meta[0]?.total_liabilities;
  const TotalEquity =
    BalanceSheetDataDetails && BalanceSheetDataDetails?.meta[0]?.total_equity;

  const assetsData = BalanceSheetData?.[0]?.assets || [];
  const liabilitiesData = BalanceSheetData?.[1]?.liabilities || [];
  const equityData = BalanceSheetData?.[2]?.equity || [];

  const TotalEquityAndLibilities = TotalLiabilities + TotalEquity;

  const NumberSystem = (value) => {
    return Number(value).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handleReset = () => {
    reset();
    refetch();
  };

  return (
    <>
      <Box sx={{ mt: 2 }}>
        <HeaderDesc title="Report Filters" />
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Box sx={{ my: 2 }}>
            <TypographyLabel title={"Date"} />
            <Controller
              name="to_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  sx={{
                    width: "250px",
                    "& .MuiSvgIcon-root": {
                      width: "16px",
                      height: "16px",
                    },
                  }}
                  slotProps={{ textField: { size: "small" } }}
                  maxDate={dayjs(
                    startEndDate && startEndDate?.responseData?.to_date
                  )}
                  minDate={dayjs(
                    startEndDate && startEndDate?.responseData?.from_date
                  )}
                  value={field.value ? dayjs(field.value) : null}
                  onChange={(date) =>
                    field.onChange(
                      date ? dayjs(date).format("YYYY-MM-DD") : null
                    )
                  }
                />
              )}
            />
          </Box>
        </LocalizationProvider>
        <RoundedButton
          title1="Generate Balance Sheet"
          onClick1={handleSubmit(GenerateSheet)}
          loading={isLoading}
        />
      </Box>

      <Box
        sx={{
          mt: 3,
          display: "flex",
          justifyContent: "space-between",
          width: { xs: "100%", sm: "100%", md: "80%" },
        }}
      >
        <HeaderDesc title="Balance Sheet" />
        <ExportButtonWithOptions
          baseURL={`${BASE_URL}/accounting/api/v1/reporting/balance-sheet/?to_date=${
            toDate !== "" ? toDate : dayjs().format("YYYY-MM-DD")
          }`}
          // endDate={toDate !== "" ? toDate : dayjs().format("YYYY-MM-DD")}
          moduleName="Balance Sheet"
          filesType={[
            { label: "CSV", value: "csv" },
            { label: "PDF", value: "pdf" },
          ]}
        />
      </Box>
      <Box
        sx={{
          width: { xs: "100%", sm: "100%", md: "80%" },
          overflowX: "auto",
        }}
      >
        <Box>
          {isLoading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "200px",
              }}
            >
              <CircularProgress />
            </Box>
          ) : BalanceSheetData?.length > 0 ? (
            <Table>
              <TableBody>
                {["Assets", "Liabilities", "Equity"].map((category) => (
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
                          fontWeight: 600,
                          color: theme.palette.secondary[1000],
                          fontSize: "16px",
                        }}
                      >
                        {category === "Assets"
                          ? NumberSystem(TotalAssets)
                          : category === "Liabilities"
                          ? NumberSystem(TotalLiabilities)
                          : category === "Equity"
                          ? NumberSystem(TotalEquity)
                          : null}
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
                                {(category === "Assets"
                                  ? assetsData
                                  : category === "Liabilities"
                                  ? liabilitiesData
                                  : category === "Equity"
                                  ? equityData
                                  : []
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
                                        {NumberSystem(row?.total_amount)}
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
                                                      {NumberSystem(
                                                        item?.amount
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
                    Total Equity and Liabilities
                  </DefTableCell>
                  <DefTableCell
                    sx={{
                      borderBottom: "none",
                      textAlign: "right",
                      color: theme.palette.secondary[1000],
                    }}
                  >
                    {NumberSystem(TotalEquityAndLibilities)}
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
    </>
  );
}

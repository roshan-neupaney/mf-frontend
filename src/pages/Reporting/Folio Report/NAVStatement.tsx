import React, { useCallback, useState } from "react";
import {
  Box,
  useTheme,
  Typography,
  FormControl,
  FormControlLabel,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Autocomplete,
  TextField,
  debounce,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import RoundedButton from "components/Button/Button";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import dayjs from "dayjs";
import { useGetNAVIncomeExpenseStatement } from "services/Reporting/IncomeStatement/IncomeStatementServices";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { useGlobalStore } from "store/GlobalStore";
import {
  nepaliMonths,
  nepaliYears,
} from "constants/NepaliDateOption/NepaliDate";

interface NavData {
  id: string;
  particulars: string;
  kartik_amount: number;
  mangshir_amount: number;
  isExpandable?: boolean;
  children?: NavData[];
}

interface EquityAllocation {
  id: string;
  name: string;
  value: number;
  holdings: number;
}

interface EquityAllocationData {
  id: number;
  category: string;
  value: number;
  holdings: number;
  subItems: EquityAllocation[];
}

const navData: NavData[] = [
  {
    id: "investments",
    particulars: "Investments (A)",
    kartik_amount: 1351947389.0,
    mangshir_amount: 1351947389.0,
    isExpandable: true,
    children: [
      {
        id: "shares",
        particulars: "Investment in Listed/Non-Listed Shares",
        kartik_amount: 1059004910.0,
        mangshir_amount: 1059004910.0,
      },
      {
        id: "bonds",
        particulars: "Bond & Debentures",
        kartik_amount: 73304000.0,
        mangshir_amount: 73304000.0,
      },
      {
        id: "ipo",
        particulars: "Investment in IPO/FPO/Rightshare/Bonus",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
      {
        id: "fixed",
        particulars: "Fixed Income Instruments",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
    ],
  },
  {
    id: "current-assets",
    particulars: "Current Assets (B)",
    kartik_amount: 1351947389.0,
    mangshir_amount: 1351947389.0,
    isExpandable: true,
    children: [
      {
        id: "bank",
        particulars: "Bank Balance",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
      {
        id: "other-assets",
        particulars: "Other Assets",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
    ],
  },
  {
    id: "current-liabilities",
    particulars: "Current Liabilities (C)",
    kartik_amount: 1351947389.0,
    mangshir_amount: 1351947389.0,
    isExpandable: true,
    children: [
      {
        id: "other-liabilities",
        particulars: "Other Liabilities",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
      {
        id: "publication",
        particulars: "Publication, Listing And Other Fees",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
      {
        id: "audit",
        particulars: "Audit Fee",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
      {
        id: "manager",
        particulars: "Scheme Manager and Depository Fee",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
      {
        id: "supervisor",
        particulars: "Fund Supervisor Fee",
        kartik_amount: 1351947389.0,
        mangshir_amount: 1351947389.0,
      },
    ],
  },
  {
    id: "total",
    particulars: "Total Assets",
    kartik_amount: 1351947389.0,
    mangshir_amount: 1351947389.0,
  },
  {
    id: "nav",
    particulars: "NAV",
    kartik_amount: 1351947389.0,
    mangshir_amount: 1351947389.0,
  },
];

const EquityAllocationData: EquityAllocationData[] = [
  {
    id: 1,
    category: "Commercial Banks",
    holdings: 20000,
    value: 20000,
    subItems: [
      { id: "1.1", name: "NABIL", holdings: 10000, value: 10000 },
      { id: "1.2", name: "NICA", holdings: 10000, value: 10000 },
    ],
  },
  {
    id: 2,
    category: "Hydropower",
    holdings: 20000,
    value: 20000,
    subItems: [
      { id: "2.1", name: "MHCL", holdings: 10000, value: 10000 },
      { id: "2.2", name: "JOSHI", holdings: 10000, value: 10000 },
    ],
  },
  {
    id: 3,
    category: "Mutual Funds",
    holdings: 20000,
    value: 20000,
    subItems: [
      { id: "3.1", name: "NADDF", holdings: 10000, value: 10000 },
      { id: "3.2", name: "NLCF", holdings: 10000, value: 10000 },
    ],
  },
];

export default function NAVStatement() {
  const theme = useTheme();
  const { control, watch, setValue } = useForm({});
  const [expanded, setExpanded] = useState<string[]>([]);
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [nepaliDate, setNepaliDate] = useState<string>("");
  const [selectedMonth, setSelectedMonth] = useState<string>("");

  // const handleNepaliDateChange = (event) => {
  //   setNepaliDate(event.target.value);
  // };

  // const handleMonthChange = (event, newValue) => {
  //   setSelectedMonth(newValue);
  // };

  const [showIncomeStatement, setShowIncomeStatement] =
    useState<boolean>(false);
  const [showEquityAllocation, setShowEquityAllocation] =
    useState<boolean>(false);

  const [expandedMainCategories, setExpandedMainCategories] = useState({
    income: true,
    expenses: true,
  });
  const [expandedRows, setExpandedRows] = useState({});
  const [loadClicked, setLoadClicked] = useState<boolean>(false);

  const { data: incomeExpenseData, refetch } = useGetNAVIncomeExpenseStatement(
    nepaliDate,
    selectedMonth
  );

  const IncomeExpenseData =
    incomeExpenseData && incomeExpenseData?.responseData;

  const incomeData = IncomeExpenseData?.[0]?.income || [];
  const expensesData = IncomeExpenseData?.[1]?.expenses || [];
  // const metaData = incomeExpenseData?.meta[0] || {};

  const generateIncomeStatement = watch("generate_income_statement");
  const generateEquityAllocation = watch("generate_equity_allocation");

  const handleRowClick = (index) => {
    setExpandedRows((prevExpandedRows) => ({
      ...prevExpandedRows,
      [index]: !prevExpandedRows[index],
    }));
  };

  const toggleExpand = (id: string) => {
    setExpanded((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
  const handleGenerateFolio = () => {
    setShowIncomeStatement(generateIncomeStatement);
    setShowEquityAllocation(generateEquityAllocation);
  };

  const handleMainCategoryClick = (category) => {
    setExpandedMainCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };
  const formatAmount = (amount) => {
    return amount?.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };
  const TotalIncome =
    incomeExpenseData && incomeExpenseData?.meta[0]?.total_income;
  const TotalExpenses =
    incomeExpenseData && incomeExpenseData?.meta[0]?.total_expenses;
  const NetIncome = incomeExpenseData && incomeExpenseData?.meta[0]?.net_income;

  const handleLoad = () => {
    if (!nepaliDate || !selectedMonth) {
      setLoadClicked(true);
      setErrorMessage("Nepali Date and Nepali Month are required.");
      return;
    }
    refetch();
  };

  // const debouncedSetId = useCallback(
  //   debounce((value) => {
  //     setNepaliDate(value);
  //     setValue("nepaliDate", value);
  //   }, 500),
  //   [setValue]
  // );

  const renderTableRow = (row: NavData, level: number = 0) => {
    const isExpanded = expanded.includes(row.id);

    return (
      <React.Fragment key={row.id}>
        <TableRow
          sx={{
            "&:hover": {
              backgroundColor: row.isExpandable
                ? "rgba(0, 0, 0, 0.04)"
                : "inherit",
            },
            cursor: row.isExpandable ? "pointer" : "default",
          }}
          onClick={() => row.isExpandable && toggleExpand(row.id)}
        >
          <TableCell
            sx={{
              pl: level * 2 + 2,
              fontWeight: level === 0 ? "bold" : "normal",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            {row.particulars}
            {row.isExpandable && (
              <IconButton size="small" sx={{ p: 0 }}>
                {isExpanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
              </IconButton>
            )}
          </TableCell>
          <TableCell
            align="right"
            sx={{
              fontWeight: level === 0 ? "bold" : "normal",
            }}
          >
            {row.kartik_amount.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
          <TableCell
            align="right"
            sx={{
              fontWeight: level === 0 ? "bold" : "normal",
            }}
          >
            {row.mangshir_amount.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </TableCell>
        </TableRow>
        {row.children &&
          isExpanded &&
          row.children.map((child) => renderTableRow(child, level + 1))}
      </React.Fragment>
    );
  };

  return (
    <React.Fragment>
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
            // mb: 2,
          }}
        >
          Generate NAV Statement
        </Typography>
      </Box>

      <Box className="date-section">
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          {/* <Box sx={{ width: "28%" }} mb={1}>
            <TypographyLabel title={"Select Date"} />
            <Controller
              name="navDate"
              control={control}
              rules={{ required: true }}
              render={({ field: { onChange, value, ref } }) => {
                return (
                  <DatePicker
                    value={value ? value : null}
                    onChange={onChange}
                    inputRef={ref}
                    maxDate={dayjs()}
                    minDate={dayjs(allotmentDate)}
                    views={["month", "year"]}
                    sx={{
                      width: "100%",
                      "& .MuiSvgIcon-root": {
                        width: "16px",
                        height: "16px",
                      },
                    }}
                    slotProps={{
                      textField: { size: "small" },
                    }}
                  />
                );
              }}
            />
          </Box> */}

          <Box sx={{ display: "flex", gap: 2 }}>
            <Box sx={{ width: "24%", mt: 2 }} mb={1}>
              <TypographyLabel title={"Year"} />
              {/* <TextField
                size="small"
                fullWidth
                value={nepaliDate}
                // onChange={handleNepaliDateChange}
                // onChange={(e) => setNepaliDate(e.target.value)}
                onChange={(e) => debouncedSetId(e.target.value)}
                placeholder="YYYY"
                inputProps={{
                  maxLength: 4,
                  pattern: "\\d{4}-\\d{2}-\\d{2}",
                }}
              /> */}
              <Autocomplete
                size="small"
                options={nepaliYears}
                value={nepaliDate}
                onChange={(e, newValue) => setNepaliDate(newValue)}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select Year" />
                )}
              />
            </Box>

            <Box sx={{ width: "24%", mt: 2 }} mb={1}>
              <TypographyLabel title={" Month"} />
              <Autocomplete
                size="small"
                options={nepaliMonths}
                value={selectedMonth}
                // onChange={handleMonthChange}
                onChange={(e, newValue) => setSelectedMonth(newValue)}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Select Month" />
                )}
              />
            </Box>

            <Box sx={{ mt: 4 }}>
              <RoundedButton title1="Load" onClick1={handleLoad} />
            </Box>
          </Box>
        </LocalizationProvider>
      </Box>

      <Box sx={{ mt: 1, display: "flex", flexDirection: "column" }}>
        <FormControl>
          <Controller
            name="generate_income_statement"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="Generate Income Statement"
                labelPlacement="end"
              />
            )}
          />
        </FormControl>

        <FormControl>
          <Controller
            name="generate_equity_allocation"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox {...field} checked={field.value} />}
                label="Generate Equity Allocation"
                labelPlacement="end"
              />
            )}
          />
        </FormControl>
      </Box>

      <Box>
        <RoundedButton title1="Generate Folio" onClick1={handleGenerateFolio} />
      </Box>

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
          }}
        >
          NAV Statement
        </Typography>
      </Box>
      <TableContainer
        component={Paper}
        sx={{
          mt: 3,
          mb: 3,
          width: { xs: "100%", sm: "100%", md: "110%", lg: "150%", xl: "160%" },
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold" }}>Particulars</TableCell>
              <TableCell align="right" sx={{ fontWeight: "bold" }}>
                Previous Month 2081
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: "bold" }}>
                This Month 2081
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>{navData.map((row) => renderTableRow(row))}</TableBody>
        </Table>
      </TableContainer>
      {/* {showIncomeStatement && (
        <Box className="income-statement">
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
              }}
            >
              Income Statement
            </Typography>
          </Box>
          <TableContainer
            component={Paper}
            sx={{
              mt: 3,
              mb: 3,
              width: {
                xs: "100%",
                sm: "100%",
                md: "110%",
                lg: "150%",
                xl: "160%",
              },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: "bold" }}>Particulars</TableCell>
                  <TableCell align="right" sx={{ fontWeight: "bold" }}>
                    Kartik 2081
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: "bold" }}>
                    Mangshir 2081
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {IncomeData.map((row) => renderTableRow(row))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )} */}

      {showIncomeStatement && (
        <Box className="income-statement">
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
              }}
            >
              Income Statement
            </Typography>
          </Box>
          <TableContainer
            component={Paper}
            sx={{
              mt: 3,
              mb: 3,
              width: {
                xs: "100%",
                sm: "100%",
                md: "110%",
                lg: "150%",
                xl: "160%",
              },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: "bold" }}>Particulars</TableCell>
                  <TableCell align="right" sx={{ fontWeight: "bold" }}>
                    Previous Month 2081
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: "bold" }}>
                    This Month 2081
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow
                  // sx={{ backgroundColor: "#fafafa" }}
                  onClick={() => handleMainCategoryClick("income")}
                >
                  <TableCell sx={{ fontWeight: "bold" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      Income
                      <IconButton size="small">
                        {expandedMainCategories.income ? (
                          <KeyboardArrowUp />
                        ) : (
                          <KeyboardArrowDown />
                        )}
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: "bold" }}>
                    {formatAmount(TotalIncome)}
                  </TableCell>
                  <TableCell align="right">-</TableCell>
                </TableRow>
                {expandedMainCategories.income &&
                  incomeData.map((item, index) => (
                    <React.Fragment key={index}>
                      <TableRow
                        sx={{ backgroundColor: "#F2F1F0" }}
                        onClick={() => handleRowClick(`income-${index}`)}
                      >
                        <TableCell sx={{ pl: 4 }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              fontSize: "13px",
                            }}
                          >
                            {item.ledger_head}
                            <IconButton size="small">
                              {expandedRows[`income-${index}`] ? (
                                <KeyboardArrowUp />
                              ) : (
                                <KeyboardArrowDown />
                              )}
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: "13px" }}>
                          {formatAmount(item.total_amount)}
                        </TableCell>
                        <TableCell align="right">-</TableCell>
                      </TableRow>
                      {expandedRows[`income-${index}`] &&
                        item.txn.map((txn, txnIndex) => (
                          <TableRow
                            key={txnIndex}
                            sx={{
                              backgroundColor: "#ffffff",
                              fontSize: "13px",
                            }}
                          >
                            <TableCell sx={{ pl: 6, fontSize: "13px" }}>
                              {txn.sub_ledger_head}
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: "13px" }}>
                              {formatAmount(txn.amount)}
                            </TableCell>
                            <TableCell align="right">-</TableCell>
                          </TableRow>
                        ))}
                    </React.Fragment>
                  ))}

                <TableRow
                  // sx={{ backgroundColor: "#fafafa" }}
                  onClick={() => handleMainCategoryClick("expenses")}
                >
                  <TableCell sx={{ fontWeight: "bold" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      Expenses
                      <IconButton size="small">
                        {expandedMainCategories.expenses ? (
                          <KeyboardArrowUp />
                        ) : (
                          <KeyboardArrowDown />
                        )}
                      </IconButton>
                    </Box>
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ fontWeight: "bold", fontSize: "13px" }}
                  >
                    {formatAmount(TotalExpenses)}
                  </TableCell>
                  <TableCell align="right">-</TableCell>
                </TableRow>
                {expandedMainCategories.expenses &&
                  expensesData.map((item, index) => (
                    <React.Fragment key={index}>
                      <TableRow
                        sx={{ backgroundColor: "#F2F1F0", fontSize: "13px" }}
                        onClick={() => handleRowClick(`expenses-${index}`)}
                      >
                        <TableCell sx={{ pl: 4 }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                              fontSize: "13px",
                            }}
                          >
                            {item.ledger_head}
                            <IconButton size="small">
                              {expandedRows[`expenses-${index}`] ? (
                                <KeyboardArrowUp />
                              ) : (
                                <KeyboardArrowDown />
                              )}
                            </IconButton>
                          </Box>
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: "13px" }}>
                          {formatAmount(item.total_amount)}
                        </TableCell>
                        <TableCell align="right">-</TableCell>
                      </TableRow>
                      {expandedRows[`expenses-${index}`] &&
                        item.txn.map((txn, txnIndex) => (
                          <TableRow
                            key={txnIndex}
                            // sx={{ backgroundColor: "#ffffff" }}
                            sx={{ fontSize: "13px" }}
                          >
                            <TableCell sx={{ pl: 6, fontSize: "13px" }}>
                              {txn.sub_ledger_head}
                            </TableCell>
                            <TableCell align="right" sx={{ fontSize: "13px" }}>
                              {formatAmount(txn.amount)}
                            </TableCell>
                            <TableCell align="right">-</TableCell>
                          </TableRow>
                        ))}
                    </React.Fragment>
                  ))}

                <TableRow
                  sx={{ backgroundColor: "#f0f0f0", fontWeight: "bold" }}
                >
                  <TableCell sx={{ fontWeight: "bold" }}>
                    Net Income / Expenses
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: "bold" }}>
                    {formatAmount(NetIncome)}
                  </TableCell>
                  <TableCell align="right">-</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {showEquityAllocation && (
        <Box className="equity-allocation">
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
              }}
            >
              Equity Allocation
            </Typography>
          </Box>
          <TableContainer
            component={Paper}
            sx={{
              mt: 3,
              mb: 3,
              width: {
                xs: "100%",
                sm: "100%",
                md: "110%",
                lg: "150%",
                xl: "160%",
              },
            }}
          >
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>S. No</TableCell>
                  <TableCell>Particulars</TableCell>
                  <TableCell align="right">Holdings</TableCell>
                  <TableCell align="right">Value</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {EquityAllocationData.map((item) => (
                  <React.Fragment key={item.id}>
                    <TableRow>
                      <TableCell>{item.id}</TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell align="right">
                        {item.holdings.toLocaleString()}
                      </TableCell>
                      <TableCell align="right">
                        {item.value.toLocaleString()}
                      </TableCell>
                    </TableRow>
                    {item.subItems.map((subItem) => (
                      <TableRow key={subItem.id} sx={{ bgcolor: "#F2F1F0" }}>
                        <TableCell>{subItem.id}</TableCell>
                        <TableCell>{subItem.name}</TableCell>
                        <TableCell align="right">
                          {subItem.holdings.toLocaleString()}
                        </TableCell>
                        <TableCell align="right">
                          {subItem.value.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </React.Fragment>
  );
}

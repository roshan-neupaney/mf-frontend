import React, { useState, useCallback } from "react";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Collapse,
  IconButton,
  debounce,
  useTheme,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import SearchText from "components/Button/Search";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import DownloadButton from "components/Button/DownloadExcel";

interface InvestmentData {
  responseData: {
    commercial_bank: InvestmentCategory;
    mutual_fund: InvestmentCategory;
    hydropower: InvestmentCategory;
    total_investment_amount: number;
    total_market_amount: number;
  };
}

interface InvestmentCategory {
  min_value: number;
  max_value: number;
  data: InvestmentSector[];
}

interface InvestmentSector {
  sector: string;
  investment_amount: number;
  market_value: number;
  sector_exposure?: number;
  min_value: number;
  max_value: number;
}

const investmentData: InvestmentData = {
  responseData: {
    commercial_bank: {
      min_value: 0.0,
      max_value: 60.0,
      data: [
        {
          sector: "NABIL",
          investment_amount: 0,
          market_value: 0.0,
          sector_exposure: 0.0,
          min_value: 25.0,
          max_value: 35.0,
        },
        {
          sector: "NIC",
          investment_amount: 233962.56,
          market_value: 264284.45,
          sector_exposure: 0.0,
          min_value: 2.5,
          max_value: 7.5,
        },
        {
          sector: "LAXMI",
          investment_amount: 0,
          market_value: 0.0,
          sector_exposure: 0.0,
          min_value: 0.0,
          max_value: 2.5,
        },
        {
          sector: "GARIMA",
          investment_amount: 0,
          market_value: 0.0,
          sector_exposure: 0.0,
          min_value: 2.5,
          max_value: 5.0,
        },
      ],
    },
    mutual_fund: {
      min_value: 0.0,
      max_value: 2.0,
      data: [
        {
          sector: "NADDF",
          investment_amount: 280.04,
          market_value: 4722.55,
          sector_exposure: 0.0,
          min_value: 0.0,
          max_value: 100.0,
        },
        {
          sector: "NLCF",
          investment_amount: 180.04,
          market_value: 4722.55,
          sector_exposure: 0.0,
          min_value: 0.0,
          max_value: 100.0,
        },
      ],
    },
    hydropower: {
      min_value: 10.0,
      max_value: 60.0,
      data: [
        {
          sector: "MHCL",
          market_value: 2000.0,
          investment_amount: 2000.0,
          min_value: 0.0,
          max_value: 60.0,
        },
        {
          sector: "JOSHI",
          market_value: 3042500.0,
          investment_amount: 3903818.0,
          min_value: 0.0,
          max_value: 20.0,
        },
      ],
    },
    total_investment_amount: 75946690.97,
    total_market_amount: 84707177.37,
  },
};

export default function EquityAllocation() {
  const theme = useTheme();
  const { control, handleSubmit, setValue } = useForm({});

  const categorie = [
    { name: "Commercial Banks", key: "commercial_bank" },
    { name: "Hydropower", key: "hydropower" },
    { name: "Mutual Fund", key: "mutual_fund" },
  ];

  const [id, setId] = useState<string>("");
  const [expandedRows, setExpandedRows] = useState({});
  const [view, setView] = useState<string>("Summary View");
  const [selectedCategories, setSelectedCategories] = useState<{
    [key: string]: string;
  }>({
    commercial_bank: "",
    mutual_fund: "",
    hydropower: "",
  });

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
    }, 500),
    [setValue]
  );

  const handleToggleExpand = (categoryKey) => {
    setExpandedRows((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  const handleDownloadExcel = () => {};

  const getTotalMarketValue = (categoryKey) => {
    const categoryData = investmentData?.responseData[categoryKey] || [];
    if (selectedCategories[categoryKey]) {
      const selectedItem = categoryData.find(
        (item) => item.sector === selectedCategories[categoryKey]
      );
      return selectedItem ? selectedItem.market_value || 0 : 0;
    }
    return categoryData?.data?.reduce(
      (total, item) => total + (item.market_value || 0),
      0
    );
  };

  const getTotalInvestmentAmount = (categoryKey) => {
    const categoryData = investmentData?.responseData[categoryKey] || [];
    if (selectedCategories[categoryKey]) {
      const selectedItem = categoryData.find(
        (item) => item.sector === selectedCategories[categoryKey]
      );
      return selectedItem ? selectedItem.investment_amount || 0 : 0;
    }
    return categoryData?.data?.reduce(
      (total, item) =>
        total +
        (item.investment_amount ||
          item.fixed_deposit_above_90_days ||
          item.bond_debenture ||
          item.bank ||
          0),
      0
    );
  };

  const getThresholdValues = (categoryKey) => {
    const categoryThreshold = investmentData?.responseData[categoryKey] || [];

    return {
      min: categoryThreshold ? categoryThreshold.min_value : "-",
      max: categoryThreshold ? categoryThreshold.max_value : "-",
    };
  };

  //   const getColorForMarketValue = (
  //     totalMarketValue,
  //     marketValue,
  //     min_value,
  //     max_value
  //   ) => {
  //     const sectorExposure = (marketValue / totalMarketValue) * 100;

  //     const minYellowThreshold = min_value * (1 + 0.1);
  //     const maxYellowThreshold = max_value * (1 - 0.1);

  //     if (sectorExposure <= min_value || sectorExposure >= max_value) {
  //       return "#B71C1C";
  //     } else if (
  //       (sectorExposure <= minYellowThreshold && sectorExposure > min_value) ||
  //       (sectorExposure >= maxYellowThreshold && sectorExposure < max_value)
  //     ) {
  //       return "#CA8A04";
  //     } else {
  //       return "#008C1F";
  //     }
  //   };

  const getColorForInvestmentAmount = (
    totalInvestmentAmount,
    investmentAmount,
    min_value,
    max_value
  ) => {
    const sectorExposure = (investmentAmount / totalInvestmentAmount) * 100;

    const minYellowThreshold = min_value * (1 + 0.1);
    const maxYellowThreshold = max_value * (1 - 0.1);

    if (sectorExposure <= min_value || sectorExposure >= max_value) {
      return "#B71C1C";
    } else if (
      (sectorExposure <= minYellowThreshold && sectorExposure > min_value) ||
      (sectorExposure >= maxYellowThreshold && sectorExposure < max_value)
    ) {
      return "#CA8A04";
    } else {
      return "#008C1F";
    }
  };

  return (
    <React.Fragment>
      <Box sx={{ mt: 2, mb: 2 }}>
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
            Equity Allocation Details
          </Typography>
        </Box>
        {/* <Box
          component="form"
          onSubmit={handleSubmit(() => {})}
          sx={{
            mt: 2,
            width: "100%",
            display: "flex",
            gap: 2,
            alignItems: "center",
          }}
        >
          <SearchText
            title="Search for Symbol"
            onChange={(e) => debouncedSetId(e.target.value)}
            onClick={handleSubmit(() => {})}
          />
          <Box sx={{ mt: -2 }}>
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
              maxDateValue={dayjs()}
            />
          </Box>
          <RoundedButton title1="Load" onClick1={handleSubmit(() => {})} />
        </Box> */}
      </Box>

      <Box
        sx={{
          width: { xs: "100%", sm: "100%", md: "110%", lg: "160%", xl: "160%" },
          overflowX: "auto",
        }}
      >
        {/* <Box sx={{ display: "flex", flexDirection: "row-reverse", mb: 1 }}>
          <DownloadButton
            // sx={{ justifyContent: "flex-end" }}
            onClick={handleDownloadExcel}
          />
        </Box> */}
        <Table
          sx={
            {
              // width: "100%",
              // borderCollapse: "collapse",
            }
          }
        >
          <TableHead
            sx={
              {
                // borderCollapse: "collapse",
              }
            }
          >
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "3%",
                  fontSize: "0.9rem",
                  textAlign: "center",
                  padding: "8px",
                }}
              >
                S.No
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "17%",
                  fontSize: "0.9rem",
                  textAlign: "left",
                  padding: "8px",
                }}
              >
                Particulars
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "right",
                  padding: "8px",
                }}
              >
                Market Valuation (NPR)
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "right",
                  padding: "8px",
                }}
              >
                Investment Threshold <br /> (Min)
              </TableCell>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "right",
                  wordWrap: "break-word",
                  whiteSpace: "normal",
                  padding: "8px",
                }}
              >
                Investment Threshold <br />
                (Max)
              </TableCell>

              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "right",
                  padding: "8px",
                }}
              >
                Holdings
              </TableCell>

              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "right",
                  padding: "8px",
                }}
              >
                Investment Amount (NPR)
              </TableCell>

              <TableCell
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "right",
                  padding: "8px",
                  whiteSpace: "nowrap",
                }}
              >
                <Typography
                  variant="body2"
                  align="center"
                  sx={{
                    fontWeight: "bold",
                    fontSize: "0.9rem",
                    textAlign: "right",
                  }}
                >
                  Exposure
                </Typography>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {categorie.map((category, catIndex) => (
              <React.Fragment key={category.key}>
                <TableRow sx={{ borderBottom: "none" }}>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "center",
                      width: "3%",
                      border: "none",
                    }}
                  >{`${catIndex + 1}`}</TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "4px 8px",
                      border: "none",
                    }}
                  >
                    {category.name}
                    <IconButton
                      size="small"
                      onClick={() => handleToggleExpand(category.key)}
                    >
                      {expandedRows[category.key] ? (
                        <KeyboardArrowUp />
                      ) : (
                        <KeyboardArrowDown />
                      )}
                    </IconButton>
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "right",
                      padding: "4px 4px",
                      width: "13.33%",
                      border: "none",
                    }}
                  >
                    {getTotalMarketValue(category.key)
                      ? getTotalMarketValue(category.key)
                          .toFixed(2)
                          .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                      : getTotalMarketValue(category.key)}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "right",
                      width: "13.33%",
                      border: "none",
                    }}
                  >
                    {getThresholdValues(category.key).min}%
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "right",
                      width: "13.33%",
                      border: "none",
                    }}
                  >
                    {getThresholdValues(category.key).max}%
                  </TableCell>

                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "right",
                      width: "13.33%",
                      border: "none",
                    }}
                  >
                    {(
                      (getTotalMarketValue(category.key) /
                        investmentData?.responseData?.total_market_amount) *
                      100
                    )
                      .toFixed(2)
                      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    %
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "right",
                      padding: "4px",
                      width: "13.33%",
                      border: "none",
                      color: getColorForInvestmentAmount(
                        investmentData?.responseData?.total_investment_amount,
                        getTotalMarketValue(category.key),
                        getThresholdValues(category.key).min,
                        getThresholdValues(category.key).max
                      ),
                    }}
                  >
                    {getTotalInvestmentAmount(category.key)
                      ? getTotalInvestmentAmount(category.key)
                          .toFixed(2)
                          .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                      : getTotalInvestmentAmount(category.key)}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "right",
                      padding: "4px",
                      width: "13.33%",
                      border: "none",
                      //   color: getColorForInvestmentAmount(
                      //     investmentData?.responseData?.total_investment_amount,
                      //     getTotalMarketValue(category.key),
                      //     getThresholdValues(category.key).min,
                      //     getThresholdValues(category.key).max
                      //   ),
                    }}
                  >
                    {(
                      (getTotalInvestmentAmount(category.key) /
                        investmentData?.responseData?.total_investment_amount) *
                      100
                    )
                      .toFixed(2)
                      .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    %
                  </TableCell>
                </TableRow>
                {expandedRows[category.key] &&
                  (view === "Summary View" || view === "Detailed View") && (
                    <TableRow
                      sx={{
                        borderBottom: "none",
                      }}
                    >
                      <TableCell
                        colSpan={8}
                        style={{
                          paddingBottom: 0,
                          paddingTop: 0,
                          border: "none",
                        }}
                      >
                        <Collapse
                          in={expandedRows[category.key]}
                          timeout="auto"
                          unmountOnExit
                        >
                          <Box margin={1}>
                            <Table
                              sx={{
                                borderCollapse: "collapse",
                                borderSpacing: 0,
                                width: "102%",
                              }}
                            >
                              <TableBody>
                                {(
                                  investmentData?.responseData[category.key] ||
                                  []
                                )?.data?.map((item, index) => (
                                  <TableRow
                                    key={index}
                                    sx={{
                                      backgroundColor:
                                        index % 2 === 0 ? "#FFFFFF" : "#FAFAFA",
                                      borderBottom: "none",
                                    }}
                                  >
                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "center",
                                        padding: "8px 8px",
                                        width: "3%",
                                      }}
                                    >
                                      <Box component="span">
                                        {`${catIndex + 1}.${index + 1}`}
                                      </Box>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "left",
                                        padding: "8px 8px",
                                        width: "17%",
                                      }}
                                    >
                                      <Box component="span">
                                        {item.sector || "N/A"}
                                      </Box>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "right",
                                        padding: "8px 16px",
                                        width: "13.33%",
                                      }}
                                    >
                                      <Box component="span">
                                        {item.min_value}%
                                      </Box>
                                    </TableCell>

                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "right",
                                        padding: "8px 16px",
                                        width: "13.33%",
                                      }}
                                    >
                                      <Box component="span">
                                        {item.max_value}%
                                      </Box>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "right",
                                        padding: "8px 12px",
                                        width: "13.33%",
                                      }}
                                    >
                                      <Box component="span">
                                        {item.market_value
                                          ?.toFixed(2)
                                          .replace(
                                            /\B(?=(\d{3})+(?!\d))/g,
                                            ","
                                          ) || 0}
                                      </Box>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "right",
                                        padding: "8px 18px",
                                        width: "13.33%",
                                      }}
                                    >
                                      <Box component="span">
                                        {(isNaN(
                                          (item.market_value /
                                            getTotalMarketValue(category.key)) *
                                            100
                                        )
                                          ? 0
                                          : (
                                              (item.market_value /
                                                getTotalMarketValue(
                                                  category.key
                                                )) *
                                              100
                                            )
                                              .toFixed(2)
                                              .replace(
                                                /\B(?=(\d{3})+(?!\d))/g,
                                                ","
                                              )) || 0}
                                        %
                                      </Box>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "right",
                                        padding: "8px",
                                        width: "13.33%",
                                        color: getColorForInvestmentAmount(
                                          getTotalMarketValue(category.key),
                                          item.investment_amount,
                                          item.min_value,
                                          item.max_value
                                        ),
                                      }}
                                    >
                                      <Box component="span">
                                        {item.investment_amount
                                          ?.toFixed(2)
                                          .replace(
                                            /\B(?=(\d{3})+(?!\d))/g,
                                            ","
                                          ) || 0}
                                      </Box>
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        border: "none",
                                        textAlign: "right",
                                        padding: "8px 4px",
                                        width: "13.33%",
                                      }}
                                    >
                                      <Box component="span">
                                        {(isNaN(
                                          (item.investment_amount /
                                            getTotalInvestmentAmount(
                                              category.key
                                            )) *
                                            100
                                        )
                                          ? 0
                                          : (
                                              (item.investment_amount /
                                                getTotalInvestmentAmount(
                                                  category.key
                                                )) *
                                              100
                                            )
                                              .toFixed(2)
                                              .replace(
                                                /\B(?=(\d{3})+(?!\d))/g,
                                                ","
                                              )) || 0}
                                        %
                                      </Box>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  )}
              </React.Fragment>
            ))}
            <TableRow>
              <TableCell
                sx={{
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                }}
              ></TableCell>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  textAlign: "left",
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                }}
              >
                Total
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                }}
              ></TableCell>
              <TableCell
                sx={{
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                }}
              ></TableCell>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  textAlign: "right",
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                  padding: "8px",
                }}
              >
                {investmentData?.responseData?.total_market_amount
                  .toFixed(2)
                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              </TableCell>

              <TableCell
                sx={{
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                }}
              ></TableCell>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  textAlign: "right",
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                  padding: "8px",
                }}
              >
                {investmentData?.responseData?.total_investment_amount
                  .toFixed(2)
                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              </TableCell>
              <TableCell
                sx={{
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                }}
              ></TableCell>
              <TableCell
                sx={{
                  backgroundColor: theme.palette.primary.light,
                  border: "none",
                }}
              ></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Box>
    </React.Fragment>
  );
}

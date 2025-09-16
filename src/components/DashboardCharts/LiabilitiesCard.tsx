import React from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  useTheme,
} from "@mui/material";

import { useGetLiabilitiesData } from "services/Dashboard/DashboadServices";

const LiabilitiesCard = () => {
  const theme = useTheme();
  const { data: LiabilitiesData } = useGetLiabilitiesData();

  const percentageChange = LiabilitiesData?.meta?.percentage_change || 0;
  const changeAmount = LiabilitiesData?.meta?.change || 0;
  const currentLiabilities =
    LiabilitiesData?.responseData?.[0]?.current_liabilities?.[0] || {};
  const nonCurrentLiabilities =
    LiabilitiesData?.responseData?.[0]?.non_current_liabilities || 0;

  // const totalAmount = LiabilitiesData?.meta?.total_amount || 0;
  const totalAmount =
    currentLiabilities.other_current_liabilities +
    currentLiabilities.fee_payables +
    currentLiabilities.provisions +
    nonCurrentLiabilities;

  const data = {
    title: "Liabilities",
    totalAmount: `NPR ${totalAmount.toLocaleString(undefined, {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    })}`,
    percentageChange: `${percentageChange}% This Month`,
    particulars: [
      {
        label: "Current Liabilities",
        value: `${(
          currentLiabilities.other_current_liabilities +
          currentLiabilities.fee_payables +
          currentLiabilities.provisions
        ).toLocaleString(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        })}`,
        subAssets: [
          {
            label: "Other Current Liabilities",
            value: ` ${
              currentLiabilities.other_current_liabilities?.toLocaleString(
                undefined,
                { maximumFractionDigits: 2, minimumFractionDigits: 2 }
              ) || 0
            }`,
          },
          {
            label: "Fee Payables",
            value: ` ${
              currentLiabilities.fee_payables?.toLocaleString(undefined, {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }) || 0
            }`,
          },
          {
            label: "Provisions",
            value: ` ${
              currentLiabilities.provisions?.toLocaleString(undefined, {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }) || 0
            }`,
          },
        ],
      },
      {
        label: "Non Current Liabilities",
        value: ` ${nonCurrentLiabilities?.toLocaleString(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        })}`,
      },
    ],
  };

  return (
    <Box
      sx={{
        border: "2px solid #D4D4D4",
        borderRadius: "15px",
        p: 2,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Typography
          sx={{
            fontSize: "20px",
            fontWeight: 500,
          }}
        >
          {data.title}
        </Typography>

        <Box>
          <Typography
            sx={{
              fontSize: "20px",
              textAlign: "right",
              fontWeight: 500,
              mb: 2,
            }}
          >
            {data.totalAmount}
          </Typography>

          {/* <Typography
            sx={{
              mb: 2,
              textAlign: "right",
              fontSize: "14px",
              color: changeAmount > 0 ? "#16A34A" : 
                     changeAmount < 0 ? "#DC2626" : 
                     "black",
            }}
          >
            {changeAmount > 0
              ? `+${changeAmount.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                })} (${data.percentageChange})`
              : `${changeAmount.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                })} (${data.percentageChange})`}
          </Typography> */}
        </Box>
      </Box>

      <TableContainer>
        <Table size="small">
          <TableBody>
            {data.particulars.map((item, index) => (
              <React.Fragment key={index}>
                <TableRow>
                  <TableCell align="left">
                    <Typography>{item.label}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography>{item.value}</Typography>
                  </TableCell>
                </TableRow>

                {item.subAssets?.map((subItem, subIndex) => (
                  <TableRow key={`${index}-${subIndex}`}>
                    <TableCell align="left" sx={{ pl: 4 }}>
                      <Typography
                        sx={{
                          fontSize: "14px",
                          color: theme.palette.grey[600],
                        }}
                      >
                        {subItem.label}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        sx={{
                          fontSize: "14px",
                          color: theme.palette.grey[600],
                        }}
                      >
                        {subItem.value}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* <Box sx={{ textAlign: "center", mt: 2 }}>
        <Link href="#" variant="body2" color="primary">
          View More
        </Link>
      </Box> */}
    </Box>
  );
};

export default LiabilitiesCard;

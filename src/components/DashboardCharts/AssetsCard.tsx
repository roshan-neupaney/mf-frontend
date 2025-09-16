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

import { useGetAssetAllocationData } from "services/Dashboard/DashboadServices";

const AssetCard = () => {
  const theme = useTheme();
  const { data: AssetAllocationData } = useGetAssetAllocationData();

  const totalAmount = AssetAllocationData?.meta?.total_amount || 0;
  const percentageChange = AssetAllocationData?.meta?.percentage_change || 0;
  const changeAmount = AssetAllocationData?.meta?.change || 0;
  const currentAssets =
    AssetAllocationData?.responseData?.[0]?.current_assets?.[0] || {};
  const fixedAccount =
    AssetAllocationData?.responseData?.[0]?.fixed_account || 0;

  const data = {
    title: "Assets",
    totalAmount: `NPR ${totalAmount.toLocaleString(undefined, {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    })}`,
    percentageChange: `${percentageChange.toLocaleString(undefined, {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    })}% This Month`,
    particulars: [
      {
        label: "Current Assets",
        value: `${(
          currentAssets.investment_in_listed_securities +
          currentAssets.investment_in_unlisted_securities +
          currentAssets.cash_and_bank +
          currentAssets.other_current_assets
        ).toLocaleString(undefined, {
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        })}`,
        subAssets: [
          {
            label: "Investment in Listed Securities",
            value: ` ${
              currentAssets.investment_in_listed_securities?.toLocaleString(
                undefined,
                { maximumFractionDigits: 2, minimumFractionDigits: 2 }
              ) || 0
            }`,
          },
          {
            label: "Investment in Unlisted Securities",
            value: ` ${
              currentAssets.investment_in_unlisted_securities?.toLocaleString(
                undefined,
                { maximumFractionDigits: 2, minimumFractionDigits: 2 }
              ) || 0
            }`,
          },
          {
            label: "Cash and Bank",
            value: ` ${
              currentAssets.cash_and_bank?.toLocaleString(undefined, {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }) || 0
            }`,
          },
          {
            label: "Other Current Assets",
            value: ` ${
              currentAssets.other_current_assets?.toLocaleString(undefined, {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }) || 0
            }`,
          },
        ],
      },
      {
        label: "Fixed Assets",
        value: ` ${fixedAccount?.toLocaleString(undefined, {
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
              fontWeight: 500,
              textAlign: "right",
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

export default AssetCard;

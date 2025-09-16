import React from "react";
import { Controller } from "react-hook-form";
import {
  Alert,
  AlertTitle,
  Box,
  MenuItem,
  Select,
  Typography,
  useTheme,
} from "@mui/material";
import TypographyLabel from "components/InputLabel/TypographyLabel";

const WalletAssignment = ({ control, walletOptions }) => {
  const theme = useTheme();

  const eSewaVendor = walletOptions?.filter((item) => item.vendor === "ESEWA");
  const KhaltiVendor = walletOptions?.filter(
    (item) => item.vendor === "KHALTI"
  );
  const ImePayVendor = walletOptions?.filter(
    (item) => item.vendor === "IME_PAY"
  );
  const CIPSVendor = walletOptions?.filter((item) => item.vendor === "CIPS");

  return (
    <React.Fragment>
      <Typography
        sx={{
          fontSize: "16px",
          fontWeight: 600,
          lineHeight: "19px",
          color: "#212121",
          textAlign: "center",
          width: "max-content",
          borderBottom: `1px solid ${theme.palette.secondary.main}`,
          mt: 3,
          mb: 1,
        }}
      >
        Wallet Account Assignment
      </Typography>

      {walletOptions.length > 0 ? (
        <>
          <Box
            sx={{
              display: "flex",
              flexBasis: "calc(50%-2rem)",
              gap: 2,
            }}
          >
            {eSewaVendor.length !== 0 && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  width: "50%",
                }}
              >
                <Typography sx={{ fontSize: "15px", fontWeight: 500 }}>
                  Wallet for eSewa
                </Typography>
                <Box>
                  <TypographyLabel title="Wallet for SIP Payments" />
                  <Controller
                    name="sip_payment_wallet_esewa"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {eSewaVendor.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
                <Box>
                  <TypographyLabel title="Wallet for Unit Purchases" />
                  <Controller
                    name="unit_purchase_wallet_esewa"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {eSewaVendor.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
              </Box>
            )}

            {KhaltiVendor.length !== 0 && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  width: "50%",
                }}
              >
                <Typography sx={{ fontSize: "15px", fontWeight: 500 }}>
                  Wallet for Khalti
                </Typography>
                <Box>
                  <TypographyLabel title="Wallet for SIP Payments" />
                  <Controller
                    name="sip_payment_wallet_khalti"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {KhaltiVendor?.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
                <Box>
                  <TypographyLabel title="Wallet for Unit Purchases" />
                  <Controller
                    name="unit_purchase_wallet_khalti"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {KhaltiVendor.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
              </Box>
            )}
          </Box>

          <Box
            sx={{
              display: "flex",
              flexBasis: "calc(50%-2rem)",
              gap: 2,
              mt: 3,
            }}
          >
            {ImePayVendor.length !== 0 && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  width: "50%",
                }}
              >
                <Typography sx={{ fontSize: "15px", fontWeight: 500 }}>
                  Wallet for IME Pay
                </Typography>
                <Box>
                  <TypographyLabel title="Wallet for SIP Payments" />
                  <Controller
                    name="sip_payment_wallet_imepay"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {ImePayVendor?.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
                <Box>
                  <TypographyLabel title="Wallet for Unit Purchases" />
                  <Controller
                    name="unit_purchase_wallet_imepay"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {ImePayVendor.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
              </Box>
            )}
            {CIPSVendor.length !== 0 && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  width: "50%",
                }}
              >
                <Typography sx={{ fontSize: "15px", fontWeight: 500 }}>
                  Wallet for Connect IPS
                </Typography>
                <Box>
                  <TypographyLabel title="Wallet for SIP Payments" />
                  <Controller
                    name="sip_payment_wallet_cips"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {CIPSVendor?.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
                <Box>
                  <TypographyLabel title="Wallet for Unit Purchases" />
                  <Controller
                    name="unit_purchase_wallet_cips"
                    control={control}
                    render={({ field }) => (
                      <Select
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: "250px",
                            },
                          },
                        }}
                        sx={{ width: "100%" }}
                        size="small"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                      >
                        {CIPSVendor.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </Box>
              </Box>
            )}
          </Box>
        </>
      ) : (
        <Box sx={{ margin: "16px 0px" }}>
          <Alert
            severity="info"
            sx={{
              borderRadius: "48px",
              color: theme.palette.secondary.darkGrey,
              backgroundColor: theme.palette.primary.light,
            }}
          >
            <AlertTitle>Info</AlertTitle>
            Inorder to add wallet account for Unit/SIP transaction, you must
            create wallet account.
          </Alert>
        </Box>
      )}
    </React.Fragment>
  );
};

export default WalletAssignment;

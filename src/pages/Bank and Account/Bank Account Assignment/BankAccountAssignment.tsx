import React, { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Box, MenuItem, Select, Typography, useTheme } from "@mui/material";

import WalletAssignment from "./WalletAssignment";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import {
  usePatchBankAccAssignment,
  useGetBankAccAssignmentList,
} from "services/BankAccountAssignment/BankAccountAssignmentService";
import { useGetBankListData } from "services/BankAccount/BankAccountServices";
import { useGetWalletAccList } from "services/BankAccount/WalletAccountServices";

export interface IAssignmentData {
  sip_payment_account: string;
  unit_purchase_account: string;
  unit_redemption_account: string;
  sip_payment_wallet_esewa: string;
  unit_purchase_wallet_esewa: string;
  sip_payment_wallet_khalti: string;
  unit_purchase_wallet_khalti: string;
  sip_payment_wallet_imepay: string;
  unit_purchase_wallet_imepay: string;
  sip_payment_wallet_cips: string;
  unit_purchase_wallet_cips: string;
}

export default function BankAccountAssignment() {
  const theme = useTheme();
  const { handleSubmit, setValue, control } = useForm<IAssignmentData>({
    defaultValues: {},
  });

  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [walletOptions, setWalletOptions] = useState([]);
  const [accountOptions, setAccountOptions] = useState([]);
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);

  const { mutate: patchBankAccAssignment, isPending } =
    usePatchBankAccAssignment();

  const { data: BankList } = useGetBankListData();
  const { data: walletList } = useGetWalletAccList();
  const { data: bankAccAssignmentListData } = useGetBankAccAssignmentList();

  useEffect(() => {
    const currentAccountsData =
      BankList?.responseData?.flatMap((bank) =>
        (bank?.bank_accounts?.CURRENT || []).map((account) => ({
          id: account.account_id,
          label: `(${bank.bank_initials}) ${account.account_number}`,
          value: account.account_id,
        }))
      ) || [];

    setAccountOptions(currentAccountsData);
  }, [BankList]);

  useEffect(() => {
    const WalletData =
      (walletList &&
        walletList?.map((items) => ({
          value: items.id,
          vendor: items.payment_method,
          label: `(${items.payment_method}) ${items.wallet_number}`,
        }))) ||
      [];

    setWalletOptions(WalletData);
  }, [walletList]);

  const handleAccountAssignment = (data: IAssignmentData) => {
    const payload = {
      sip_payment_account: data.sip_payment_account,
      unit_purchase_account: data.unit_purchase_account,
      unit_redemption_account: data.unit_redemption_account,
      sip_payment_wallet_esewa: data.sip_payment_wallet_esewa,
      unit_purchase_wallet_esewa: data.unit_purchase_wallet_esewa,
      sip_payment_wallet_khalti: data.sip_payment_wallet_khalti,
      unit_purchase_wallet_khalti: data.unit_purchase_wallet_khalti,
      sip_payment_wallet_imepay: data.sip_payment_wallet_imepay,
      unit_purchase_wallet_imepay: data.unit_purchase_wallet_imepay,
      sip_payment_wallet_cips: data.sip_payment_wallet_cips,
      unit_purchase_wallet_cips: data.unit_purchase_wallet_cips,
    };

    patchBankAccAssignment(payload, {
      onSuccess: () => {
        setSuccessMsgs("Bank Account Assignment Updated Successfully");
        setSnackbarSuccessOpen(true);
      },
      onError: (error: any) => {
        if (error.response) {
          setErrorMsgs(
            error.response.data.responseData.seed_capital_account
              ? `Account for Seed Capital: ${error.response.data.responseData.seed_capital_account[0]}`
              : error.response.data.responseData.allotted_capital_account
              ? `Account for Alloted Capital: ${error.response.data.responseData.allotted_capital_account[0]}`
              : "Something went wrong While assigning Bank Accounts."
          );
        }
        setSnackbarErrorOpen(true);
      },
    });
  };

  useEffect(() => {
    setValue(
      "sip_payment_account",
      accountOptions.find(
        (item) => item.id === bankAccAssignmentListData?.sip_payment_account
      )?.id
    );

    setValue(
      "unit_purchase_account",
      accountOptions.find(
        (item) => item.id === bankAccAssignmentListData?.unit_purchase_account
      )?.id
    );

    setValue(
      "unit_redemption_account",
      accountOptions.find(
        (item) => item.id === bankAccAssignmentListData?.unit_redemption_account
      )?.id
    );

    setValue(
      "unit_purchase_wallet_esewa",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.unit_purchase_wallet_esewa
      )?.value
    );
    setValue(
      "sip_payment_wallet_esewa",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.sip_payment_wallet_esewa
      )?.value
    );
    setValue(
      "unit_purchase_wallet_khalti",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.unit_purchase_wallet_khalti
      )?.value
    );
    setValue(
      "sip_payment_wallet_khalti",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.sip_payment_wallet_khalti
      )?.value
    );
    setValue(
      "unit_purchase_wallet_imepay",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.unit_purchase_wallet_imepay
      )?.value
    );
    setValue(
      "sip_payment_wallet_imepay",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.sip_payment_wallet_imepay
      )?.value
    );
    setValue(
      "unit_purchase_wallet_cips",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.unit_purchase_wallet_cips
      )?.value
    );
    setValue(
      "sip_payment_wallet_cips",
      walletOptions.find(
        (item) =>
          item.value === bankAccAssignmentListData?.sip_payment_wallet_cips
      )?.value
    );
  }, [bankAccAssignmentListData, setValue, accountOptions, walletOptions]);

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={snackbarSuccessOpen}
        setSnackbarOpen={setSnackbarSuccessOpen}
        message={successMsgs}
      />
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
          mt: 3,
          mb: 1,
        }}
      >
        Bank Account Assignment
      </Typography>

      <Box sx={{ mb: 2 }}>
        <TypographyLabel title="Account for SIP Payments" />
        <Controller
          name="sip_payment_account"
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
              sx={{ width: "50%" }}
              size="small"
              {...field}
              value={field.value || ""}
              onChange={(e) => field.onChange(e.target.value)}
            >
              {accountOptions.map((option) => (
                <MenuItem key={option.id} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          )}
        />
      </Box>

      <Box sx={{ mb: 2 }}>
        <TypographyLabel title="Account for Unit Purchases" />
        <Controller
          name="unit_purchase_account"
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
              sx={{ width: "50%" }}
              size="small"
              {...field}
              value={field.value || ""}
              onChange={(e) => field.onChange(e.target.value)}
            >
              {accountOptions.map((option) => (
                <MenuItem key={option.id} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          )}
        />
      </Box>

      <Box sx={{ mb: 2 }}>
        <TypographyLabel title="Account for Unit/SIP Redemptions" />
        <Controller
          name="unit_redemption_account"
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
              sx={{ width: "50%" }}
              size="small"
              {...field}
              value={field.value || ""}
              onChange={(e) => field.onChange(e.target.value)}
            >
              {accountOptions.map((option) => (
                <MenuItem key={option.id} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          )}
        />
      </Box>

      <WalletAssignment control={control} walletOptions={walletOptions} />

      <RoundedButton
        title1="Assign Accounts"
        onClick1={handleSubmit(handleAccountAssignment)}
        loading={isPending}
      />
    </React.Fragment>
  );
}

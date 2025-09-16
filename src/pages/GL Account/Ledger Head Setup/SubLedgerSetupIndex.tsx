import React, { useEffect, useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import { useForm, Controller } from "react-hook-form";
import { Box, TextField, Autocomplete } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import SchemeName from "components/Scheme Field/SchemeName";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import { useGetAccHeadQuery } from "services/AccHeadServices";
import { useGetAllLedgerHeadList } from "services/SubLedgerHeadServices";
import { useSubLedgerHeadMutation } from "services/SubLedgerHeadServices";

type LedgerHeadObj = {
  label: string;
  id: number;
};

type AccHeadObj = {
  label: string;
  account_code: string;
};

interface AccountHead {
  account_code: string;
  ledger_head: number;
  account_head: string;
  account_type: number;
  account_head_label: string;
  account_type_label: string;
  created_at: Date;
  deleted_at: Date | null;
  id: number;
  updated_at: Date | null;
}

export default function LedgerHead() {
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate);

  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [openingDate, setOpeningDate] = useState(dayjs(Date.now()));
  const [accHeadOptions, setAccHeadOptions] = useState<AccHeadObj[]>([]);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [ledgerHeadOptions, setLedgerHeadOptions] = useState<LedgerHeadObj[]>(
    []
  );

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      ledger_head: null,
      account_head: "",
      sub_ledger_head: "",
      sub_ledger_description: "",
      opening_balance: 0,
    },
  });

  const { data: AccHeadData } = useGetAccHeadQuery();
  const { data: LedgerHeadData } = useGetAllLedgerHeadList();

  const { mutate: ledgerHeadMutate, isPending } = useSubLedgerHeadMutation();

  const WatchAccountHead = watch("account_head");

  useEffect(() => {
    if (AccHeadData) {
      const newAccHeadOptions = AccHeadData?.map((item) => ({
        account_code: item.account_code,
        label: item.account_head,
      }));

      setAccHeadOptions(newAccHeadOptions);
    }
  }, [AccHeadData]);

  useEffect(() => {
    if (LedgerHeadData) {
      const newLedgerHeadOptions = LedgerHeadData?.responseData
        ?.filter((item) => item.account_head_code === WatchAccountHead)
        .map((item: AccountHead) => ({
          id: item.id,
          label: item.ledger_head,
        }));
      setLedgerHeadOptions(newLedgerHeadOptions);
    }
  }, [LedgerHeadData, WatchAccountHead]);

  const handleAddSubLedger = async (data) => {
    const payload = {
      ledger_head: String(data.ledger_head),
      sub_ledger_head: data.sub_ledger_head,
      sub_ledger_description: data.sub_ledger_description,
      sub_ledger_opening_date: openingDate.format("YYYY-MM-DD"),
      opening_balance: data.opening_balance,
    };

    ledgerHeadMutate(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setSuccessMsgs("Sub-Ledger Head Added Successfully!");
        reset({
          ledger_head: null,
          account_head: null,
          sub_ledger_head: "",
          sub_ledger_description: "",
          opening_balance: 0,
        });
      },
      onError: (error) => {
        if (axios.isAxiosError(error) && error.response) {
          if (error.response.data.ledger_head) {
            setErrorMsgs(`Ledger Head: ${error.response.data.ledger_head[0]}`);
          } else if (error.response.data.sub_ledger_head) {
            setErrorMsgs(
              `Sub-Ledger Head: ${error.response.data.sub_ledger_head[0]}`
            );
          } else {
            setErrorMsgs("Unknown error occurred.");
          }
        } else {
          setErrorMsgs("Network error occurred.");
        }
        setSnackbarErrorOpen(true);
      },
    });
  };

  const handleReset = () => {
    reset({
      ledger_head: null,
      sub_ledger_head: "",
      sub_ledger_description: "",
      opening_balance: 0,
    });
    setLedgerHeadOptions([]);
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleAddSubLedger)}
      sx={{
        display: "flex",
        justifyContent: "flex-start",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 2,
        width: "100%",
        flex: 1,
      }}
    >
      <SuccessBar
        snackbarOpen={snackbarOpen}
        setSnackbarOpen={setSnackbarOpen}
        message={successMsgs}
      />

      <ErrorBar
        snackbarOpen={snackbarErrorOpen}
        setSnackbarOpen={setSnackbarErrorOpen}
        message={errorMsgs}
      />

      <Box sx={{ width: "80%" }}>
        <SchemeName />
      </Box>

      <Box sx={{ width: "100%" }}>
        <TypographyLabel title="Account Head" />
        <Controller
          name="account_head"
          control={control}
          render={({ field }) => (
            <Autocomplete
              sx={{
                width: "40%",
              }}
              size="small"
              options={accHeadOptions}
              getOptionLabel={(option) => option.label || ""}
              isOptionEqualToValue={(option, value) =>
                option.account_code === value?.account_code
              }
              value={
                accHeadOptions?.find(
                  (opt) => opt.account_code === field.value
                ) || null
              }
              onChange={(event, value) => field.onChange(value?.account_code)}
              renderInput={(params) => (
                <TextField {...params} placeholder="Enter Account Head Name" />
              )}
            />
          )}
        />
      </Box>

      <Box sx={{ width: "100%" }}>
        <TypographyLabel title="Ledger Head" />
        <Controller
          name="ledger_head"
          control={control}
          render={({ field }) => (
            <Autocomplete
              sx={{
                width: "40%",
              }}
              size="small"
              options={ledgerHeadOptions}
              getOptionLabel={(option) => option.label || ""}
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              value={
                ledgerHeadOptions.find((opt) => opt.id === field.value) || null
              }
              onChange={(event, value) => field.onChange(value?.id)}
              renderInput={(params) => (
                <TextField {...params} placeholder="Select Ledger Head Name" />
              )}
            />
          )}
        />
      </Box>

      <Box sx={{ width: "100%" }}>
        <TypographyLabel title="Sub-Ledger Head" />
        <Controller
          name="sub_ledger_head"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              placeholder="Enter Sub-Ledger Head"
              sx={{
                width: "40%",
              }}
            />
          )}
        />
      </Box>

      <Box sx={{ width: "100%" }}>
        <TypographyLabel title="Sub-Ledger Head Description" />
        <Controller
          name="sub_ledger_description"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              fullWidth
              multiline
              minRows={2}
              placeholder="Description"
              sx={{
                width: "40%",
              }}
            />
          )}
        />
      </Box>

      <Box sx={{ width: "100%" }}>
        <TypographyLabel title="Opening Date" />

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DatePicker
            sx={{
              width: "40%",
              "& .MuiOutlinedInput-input": {
                height: "0.5rem",
              },
            }}
            maxDate={dayjs()}
            value={openingDate}
            onChange={(newVal) => setOpeningDate(newVal)}
            minDate={dayjs(dayCloseNAVDate ? MinDaycloseDate : allotmentDate)}
          />
        </LocalizationProvider>
      </Box>

      <Box sx={{ width: "40%" }}>
        <TypographyLabel title={"Opening Balance"} />
        <Controller
          name="opening_balance"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              size="small"
              placeholder="10000"
              error={!!errors.opening_balance}
              helperText={errors.opening_balance?.message}
            />
          )}
        />
      </Box>

      <RoundedButton
        title1="Add Sub Ledger"
        title2="Reset"
        onClick2={handleReset}
        loading={isPending}
      />
    </Box>
  );
}

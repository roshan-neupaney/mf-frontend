import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import axios from "axios";
import { Box, TextField, Autocomplete } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import SchemeName from "components/Scheme Field/SchemeName";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import { useGetAccHeadQuery } from "services/AccHeadServices";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { useLedgerHeadMutation } from "services/LedgerHeadServices";

type AccHeadObj = {
  label: string;
  id: number;
};
interface AccountHead {
  account_code: string;
  account_head: string;
  account_type: number;
  account_type_label: string;
  created_at: Date;
  deleted_at: Date | null;
  id: number;
  updated_at: Date | null;
}

type LedgerHeadInput = {
  ledger_head: string;
  ledger_description: string;
  account_head: number;
  ledger_opening_date: string;
};

type formInput = {
  account_head: number;
  ledger_description: string;
  ledger_head: string;
};

export default function LedgerHead() {
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate);

  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [accHeadOptions, setAccHeadOptions] = useState([]);
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [openingDate, setOpeningDate] = useState(dayjs(Date.now()));
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);

  const { control, handleSubmit, reset } = useForm({
    defaultValues: {
      account_head: null,
      ledger_head: "",
      ledger_description: "",
    },
  });

  //react queries & Mutation
  const {
    data: AccHeadData,
    isFetching: accHeadFetching,
    refetch,
  } = useGetAccHeadQuery();
  const { mutate: ledgerHeadMutate, isPending } = useLedgerHeadMutation();

  useEffect(() => {
    if (AccHeadData) {
      AccHeadData.map((item: AccountHead) => {
        const accHeadObj: AccHeadObj = {
          label: item.account_head,
          id: item.id,
        };

        setAccHeadOptions((prev) => [...prev, accHeadObj]);
      });
    }
  }, [accHeadFetching, AccHeadData]);

  const handleAddLedgerHead: SubmitHandler<formInput> = async (data) => {
    const postDate = {
      ledger_opening_date: openingDate.format("YYYY-MM-DD"),
    };
    const fullData: LedgerHeadInput = { ...data, ...postDate };

    ledgerHeadMutate(fullData, {
      onSuccess: () => {
        setSnackbarSuccessOpen(true);
        setSuccessMsgs("Ledger Head added successfully!");
        reset();
      },
      onError: (error) => {
        if (axios.isAxiosError(error) && error.response) {
          setErrorMsgs(
            error.response.data.error
              ? error.response.data.error
              : error.response.data.details
              ? error.response.data.details
              : "Error occurred while adding Ledger Head."
          );
        } else {
          setErrorMsgs("An unexpected error occurred.");
        }
        setSnackbarErrorOpen(true);
      },
    });
  };

  const handleReset = () => {
    reset({
      account_head: null,
      ledger_head: "",
      ledger_description: "",
    });
    refetch();
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(handleAddLedgerHead)}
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
        snackbarOpen={snackbarSuccessOpen}
        setSnackbarOpen={setSnackbarSuccessOpen}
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
              isOptionEqualToValue={(option, value) => option.id === value?.id}
              value={
                accHeadOptions?.find((opt) => opt.id === field.value) || null
              }
              onChange={(event, value) => field.onChange(value?.id)}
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
            <TextField
              {...field}
              size="small"
              placeholder="Enter Ledger Head"
              sx={{
                width: "40%",
              }}
            />
          )}
        />
      </Box>

      <Box sx={{ width: "100%" }}>
        <TypographyLabel title="Ledger Head Description" />
        <Controller
          name="ledger_description"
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

      <RoundedButton
        title1="Add Ledger Head"
        title2="Reset"
        onClick2={handleReset}
        loading={isPending}
      />
    </Box>
  );
}

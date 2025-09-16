import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";

import { Box } from "@mui/material";

import AutoBookingParameterTable, {
  IExpensesData,
} from "./AutoBookingParameterTable";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";

import {
  useGetAutoBookingData,
  usePatchAutoBookFees,
} from "services/GeneralParameters/AutoBookingParametersServices";

const AutoBookingParameter = () => {
  const { control, handleSubmit, setValue, watch } = useForm<IExpensesData>({
    defaultValues: {
      scheme_fee_amount: "",
      scheme_fee_effective_date: "",
      cdsc_fee_amount: "",
      cdsc_fee_effective_date: "",
      software_fee_amount: "",
      software_fee_effective_date: "",
      listing_fee_amount: "",
      listing_fee_effective_date: "",
      transaction_date: dayjs(),
    },
  });

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successbarOpen, setSuccessbarOpen] = useState<boolean>(false);

  const { data: autoBookData } = useGetAutoBookingData();
  const { mutate: autoBookDataCreate, isPending } = usePatchAutoBookFees();

  const handleUpdateFees = (data: IExpensesData) => {
    const payload = {
      cdsc_fee_m1: data.cdsc_fee_m1,
      cdsc_fee_m2: data.cdsc_fee_m2,
      cdsc_fee_amount: data.cdsc_fee_amount,
      cdsc_fee_effective_date: dayjs(data.cdsc_fee_effective_date).format(
        "YYYY-MM-DD"
      ),
      listing_fee_m1: data.listing_fee_m1,
      listing_fee_m2: data.listing_fee_m2,
      listing_fee_amount: data.listing_fee_amount,
      listing_fee_effective_date: dayjs(data.listing_fee_effective_date).format(
        "YYYY-MM-DD"
      ),
      scheme_fee_m1: data.scheme_fee_m1,
      scheme_fee_m2: data.scheme_fee_m2,
      scheme_fee_amount: data.scheme_fee_amount,
      scheme_fee_effective_date: dayjs(data.scheme_fee_effective_date).format(
        "YYYY-MM-DD"
      ),
      software_fee_m1: data.software_fee_m1,
      software_fee_m2: data.software_fee_m2,
      software_fee_amount: data.software_fee_amount,
      software_fee_effective_date: dayjs(
        data.software_fee_effective_date
      ).format("YYYY-MM-DD"),
    };

    autoBookDataCreate(payload, {
      onSuccess: () => {
        setSuccessbarOpen(true);
      },
      onError: (error: any) => {
        setErrorbarOpen(true);
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.details
              ? error.response.data.details
              : "An error occured while updating Annual Operating fees."
          );
        }
      },
    });
  };

  useEffect(() => {
    if (autoBookData && autoBookData?.isSuccess) {
      setValue(
        "scheme_fee_amount",
        autoBookData?.responseData?.scheme_fee_amount
      );
      setValue(
        "scheme_fee_effective_date",
        dayjs(autoBookData?.responseData?.scheme_fee_effective_date)
      );
      setValue(
        "scheme_fee_m1",
        autoBookData?.responseData?.scheme_fee_m1 || false
      );
      setValue(
        "scheme_fee_m2",
        autoBookData?.responseData?.scheme_fee_m2 || false
      );

      setValue("cdsc_fee_amount", autoBookData?.responseData?.cdsc_fee_amount);
      setValue(
        "cdsc_fee_effective_date",
        dayjs(autoBookData?.responseData?.cdsc_fee_effective_date)
      );
      setValue("cdsc_fee_m1", autoBookData?.responseData?.cdsc_fee_m1 || false);
      setValue("cdsc_fee_m2", autoBookData?.responseData?.cdsc_fee_m2 || false);

      setValue(
        "software_fee_amount",
        autoBookData?.responseData?.software_fee_amount
      );
      setValue(
        "software_fee_effective_date",
        dayjs(autoBookData?.responseData?.software_fee_effective_date)
      );
      setValue(
        "software_fee_m1",
        autoBookData?.responseData?.software_fee_m1 || false
      );
      setValue(
        "software_fee_m2",
        autoBookData?.responseData?.software_fee_m2 || false
      );

      setValue(
        "listing_fee_amount",
        autoBookData?.responseData?.listing_fee_amount
      );
      setValue(
        "listing_fee_effective_date",
        dayjs(autoBookData?.responseData?.listing_fee_effective_date)
      );
      setValue(
        "listing_fee_m1",
        autoBookData?.responseData?.listing_fee_m1 || false
      );
      setValue(
        "listing_fee_m2",
        autoBookData?.responseData?.listing_fee_m2 || false
      );
    }
  }, [autoBookData, setValue]);

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={successbarOpen}
        setSnackbarOpen={setSuccessbarOpen}
        message={"Annual operating fees updated Successfully."}
      />
      <ErrorBar
        message={errorMessage}
        snackbarOpen={errorbarOpen}
        setSnackbarOpen={setErrorbarOpen}
      />

      <Box my={2}>
        <HeaderDesc title="Annual Operating Fees" />
      </Box>

      <AutoBookingParameterTable
        control={control}
        watchData={watch}
        isLoading={isPending}
        tableData={autoBookData?.responseData ?? {}}
        handleUpdate={handleSubmit(handleUpdateFees)}
      />
    </React.Fragment>
  );
};

export default AutoBookingParameter;

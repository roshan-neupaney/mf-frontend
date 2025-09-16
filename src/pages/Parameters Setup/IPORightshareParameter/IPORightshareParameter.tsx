import { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { Box, FormLabel, TextField } from "@mui/material";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import {
  useGetIPORightshareParameterList,
  usePatchIPORightshareParameter,
} from "services/GeneralParameters/IPORightshareParameterService";

const schema = yup.object().shape({
  ipo_lock_in_period: yup
    .number()
    .required("IPO Lock In Period is required")
    .typeError("IPO Lock In Period must be a number")
    .min(0, "IPO Lock In Period cannot be negative")
    .integer("IPO Lock In Period must be an integer"),
  fpo_lock_in_period: yup
    .number()
    .required("FPO Lock In Period is required")
    .min(0, "FPO Lock In Period cannot be negative")
    .typeError("FPO Lock In Period must be a number")
    .integer("FPO Lock In Period must be an integer"),
});

const IPORightshareParameter = () => {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      ipo_lock_in_period: 180,
      fpo_lock_in_period: 0,
    },
  });

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successbarOpen, setSuccessbarOpen] = useState<boolean>(false);

  const { data: generalParameterData } = useGetIPORightshareParameterList();

  const { mutate: patchGeneralParameter, isPending } =
    usePatchIPORightshareParameter();

  useEffect(() => {
    if (generalParameterData) {
      const responseData = generalParameterData.responseData;

      const entryLoadMap = {
        ipo_lock: "ipo_lock_in_period",
        fpo_lock: "fpo_lock_in_period",
      };
      responseData?.forEach((period) => {
        const fieldName = entryLoadMap[period.name];
        if (fieldName) {
          setValue(fieldName, period.value ?? "");
        }
      });
    }
  }, [generalParameterData, setValue]);

  const onSubmit = (data: any) => {
    const payload = {
      locked_in_period: [
        {
          ipo_lock: data.ipo_lock_in_period,
          fpo_lock: data.fpo_lock_in_period,
        },
      ],
    };
    patchGeneralParameter(payload, {
      onSuccess: () => {
        setSuccessbarOpen(true);
      },
      onError: (error: any) => {
        setErrorMessage(error.message);
        setErrorbarOpen(true);
      },
    });
  };

  return (
    <>
      <SuccessBar
        setSnackbarOpen={setSuccessbarOpen}
        snackbarOpen={successbarOpen}
        message="Parameters Updated Successfully"
      />

      <ErrorBar
        setSnackbarOpen={setErrorbarOpen}
        snackbarOpen={errorbarOpen}
        message={errorMessage}
      />

      <Box sx={{ mt: 2 }}>
        <HeaderDesc title="IPO/FPO Parameters" />
        <Box component="form">
          <Box>
            <FormLabel sx={{ display: "flex", mt: 2 }}>
              IPO Lock In Period (Days)
            </FormLabel>
            <Controller
              name="ipo_lock_in_period"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  placeholder="180"
                  error={errors.ipo_lock_in_period ? true : false}
                  helperText={
                    errors.ipo_lock_in_period
                      ? errors.ipo_lock_in_period.message
                      : null
                  }
                  variant="outlined"
                  size="small"
                />
              )}
            />
          </Box>
          <Box>
            <FormLabel sx={{ display: "flex", mt: 2 }}>
              FPO Lock In Period (Days)
            </FormLabel>
            <Controller
              name="fpo_lock_in_period"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  placeholder="180"
                  error={errors.fpo_lock_in_period ? true : false}
                  helperText={
                    errors.fpo_lock_in_period
                      ? errors.fpo_lock_in_period.message
                      : null
                  }
                  variant="outlined"
                  size="small"
                />
              )}
            />
          </Box>
          <RoundedButton
            title1="Set Parameter"
            onClick1={handleSubmit(onSubmit)}
            loading={isPending}
          />
        </Box>
      </Box>
    </>
  );
};

export default IPORightshareParameter;

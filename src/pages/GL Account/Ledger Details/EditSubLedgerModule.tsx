import React, { useEffect, useState } from "react";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import CloseIcon from "@mui/icons-material/Close";
import { Modal, Box, TextField, Autocomplete } from "@mui/material";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import { useGetAccHeadQuery } from "services/AccHeadServices";
import { usePatchSubLedgerHead } from "services/SubLedgerHeadServices";
import { useGetAllLedgerHeadList } from "services/SubLedgerHeadServices";

interface EditModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  data: any;
  onSave: (updatedData: any) => void;
}

type AccHeadObj = {
  label: string;
  account_code: string;
};

const EditSubLedgerModal: React.FC<EditModalProps> = ({
  open,
  setOpen,
  data,
  onSave,
}) => {
  const [errorsbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successabarOpen, setSuccessbarOpen] = useState<boolean>(false);
  const [accHeadOptions, setAccHeadOptions] = useState<AccHeadObj[]>([]);

  const [ledgerHeadOptions, setLedgerHeadOptions] = useState<
    { label: string; ledger_head_id: number }[]
  >([]);

  const { mutate: dataMutualSetup } = usePatchSubLedgerHead(data.id);

  const schema = yup
    .object({
      sub_ledger_head: yup.string().required("Sub Ledger Head is Required"),
      sub_ledger_description: yup
        .string()
        .required("Sub Ledger Description is Required"),
    })
    .required();

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      ledger_head: data?.ledger_head,
      sub_ledger_head: data?.sub_ledger_head,
      sub_ledger_description: data?.sub_ledger_description,
    },
  });

  const { data: AccHeadData } = useGetAccHeadQuery();
  const { data: ledgerHeadData } = useGetAllLedgerHeadList();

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
    if (ledgerHeadData?.isSuccess) {
      setLedgerHeadOptions(
        ledgerHeadData?.responseData
          ?.filter((item) => item.account_head_code === WatchAccountHead)
          .map((item) => ({
            label: item.ledger_head,
            ledger_head_id: item.id,
          }))
      );
    }
  }, [ledgerHeadData, WatchAccountHead]);

  const handleSave = (data) => {
    const ledger_id = ledgerHeadOptions.find(
      (option) => option.label === data.ledger_head
    )?.ledger_head_id;

    const payload = {
      ledger_head: ledger_id,
      sub_ledger_head: data.sub_ledger_head,
      sub_ledger_description: data.sub_ledger_description,
    };

    dataMutualSetup(payload, {
      onSuccess: () => {
        setOpen(false);
        setSuccessbarOpen(true);
      },
      onError: () => {
        setErrorbarOpen(true);
      },
    });
    onSave(payload);
    setOpen(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <SuccessBar
        snackbarOpen={successabarOpen}
        message={"Sub-Ledger Head Successfully Updated!"}
        setSnackbarOpen={setSuccessbarOpen}
      />
      <ErrorBar
        snackbarOpen={errorsbarOpen}
        message={"Error in Updating Sub-Ledger Head!"}
        setSnackbarOpen={setErrorbarOpen}
      />

      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            border: "none",
            borderRadius: 5,
            width: { md: "50%", lg: "35%" },
            p: 5,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <HeaderDesc title="Edit Sub-Ledger Head" />
            <CloseIcon sx={{ cursor: "pointer" }} onClick={handleClose} />
          </Box>

          <Box
            component="form"
            sx={{ mt: 0 }}
            onSubmit={handleSubmit(handleSave)}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(1 , 1fr)",
                gap: 2,
                width: "100%",
                mb: 2,
              }}
            >
              <Box sx={{ width: "100%" }}>
                <TypographyLabel title="Account Head" />
                <Controller
                  name="account_head"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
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
                      onChange={(event, value) =>
                        field.onChange(value?.account_code)
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Enter Account Head Name"
                        />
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
                  defaultValue={data.ledger_head}
                  render={({ field }) => (
                    <Autocomplete
                      sx={{
                        width: "100%",
                      }}
                      size="small"
                      options={ledgerHeadOptions}
                      getOptionLabel={(option) => option.label}
                      isOptionEqualToValue={(option, value) => {
                        return option.ledger_head_id === value.ledger_head_id;
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Select Ledger Head Name"
                        />
                      )}
                      value={
                        ledgerHeadOptions.find((option) => {
                          return option.label === field.value;
                        }) || null
                      }
                      onChange={(event, value) =>
                        field.onChange(value ? value.label : "")
                      }
                    />
                  )}
                />
              </Box>

              <Box sx={{ width: "100%", mt: 1 }}>
                <TypographyLabel title={"Sub Ledger Head"} />
                <Controller
                  name="sub_ledger_head"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      sx={{ margin: 0, width: "100%" }}
                      size="small"
                      placeholder="Navya Large Cap Fund"
                      error={!!errors.sub_ledger_head}
                    />
                  )}
                />
              </Box>

              <Box sx={{ width: "100%", mt: 1 }}>
                <TypographyLabel title={"Sub Ledger Description"} />
                <Controller
                  name="sub_ledger_description"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      sx={{ margin: 0, width: "100%" }}
                      size="small"
                      placeholder=""
                      error={!!errors.sub_ledger_description}
                    />
                  )}
                />
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <RoundedButton title1="Update Record" />
            </Box>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default EditSubLedgerModal;

import React, { useEffect, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Modal, Box, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { usePatchBankAccount } from "services/BankAccount/BankAccountServices";

interface EditModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  data: any;
}

const EditBankAccountModal: React.FC<EditModalProps> = ({
  open,
  setOpen,
  data,
}) => {
  const [errorsbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successabarOpen, setSuccessbarOpen] = useState<boolean>(false);

  const { mutate: patchBankAccount } = usePatchBankAccount();

  const {
    control,
    handleSubmit,
    formState: { errors },

    setValue,
  } = useForm({
    defaultValues: {
      interest_rate: data.interest_rate,
      minimum_balance: data.min_balance,
    },
  });

  useEffect(() => {
    setValue("interest_rate", data.interest_rate);
    setValue("minimum_balance", data.min_balance);
  }, [data, setValue]);

  const handleSave = (value) => {
    const currentAccount = {
      bank_acc_id: data.id,
      minimum_balance: value.minimum_balance,
    };

    const callAccount = {
      bank_acc_id: data.id,
      interest_rate: value.interest_rate,
    };

    const payload = data.account_type === 2 ? callAccount : currentAccount;

    patchBankAccount(payload, {
      onSuccess: () => {
        setOpen(false);
        setSuccessbarOpen(true);
      },
      onError: () => {
        setErrorbarOpen(true);
      },
    });
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <SuccessBar
        snackbarOpen={successabarOpen}
        message={"Bank Account Successfully Updated!"}
        setSnackbarOpen={setSuccessbarOpen}
      />
      <ErrorBar
        snackbarOpen={errorsbarOpen}
        message={"Error in Updating Bank Account!"}
        setSnackbarOpen={setErrorbarOpen}
      />

      <Modal open={open} onClose={handleClose}>
        <Box
          sx={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            border: "none",
            borderRadius: 5,
            width: { md: "35%", lg: "25%" },
            p: 3,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <HeaderDesc title="Edit Bank Account" />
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
                gap: 3,
                width: "100%",
                mb: 2,
              }}
            >
              {data.account_type === 2 && (
                <Box sx={{ width: "100%", mt: 1 }}>
                  <TypographyLabel title={"Interest Rate (%)"} />
                  <Controller
                    name="interest_rate"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        sx={{ margin: 0, width: "75%" }}
                        size="small"
                        placeholder="Enter Interest Rate"
                        error={!!errors.interest_rate}
                        helperText={errors.interest_rate?.message.toString()}
                      />
                    )}
                  />
                </Box>
              )}
              {data.account_type === 3 && (
                <Box sx={{ width: "100%", mt: 1 }}>
                  <TypographyLabel title={"Minimum Balance"} />
                  <Controller
                    name="minimum_balance"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        sx={{ margin: 0, width: "75%" }}
                        size="small"
                        placeholder="Enter minimum balance"
                        error={!!errors.interest_rate}
                        helperText={errors.interest_rate?.message.toString()}
                      />
                    )}
                  />
                </Box>
              )}
            </Box>
            <Box sx={{ mt: 1 }}>
              <RoundedButton title1="Update Account" />
            </Box>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default EditBankAccountModal;

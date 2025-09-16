import { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  useTheme,
  Dialog,
  DialogContent,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";

import CapitalLogo from "../assets/Logo.svg";
import PasswordKey from "../assets/ForgotPassword.png";
import { useForgotPasswordMutataion } from "services/loginServices";
import { isAxiosError } from "axios";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import RoundedButton from "components/Button/Button";
import SuccessSnackbar from "components/Snackbar/SuccessBar";
import ErrorSnackbar from "components/Snackbar/ErrorBar";

interface IformInput {
  username: string;
  password: string;
  email: string;
  newPassword: string;
  confirmPassword: string;
}
const schema = yup.object({
  username : yup.string().required("Username is required"),
  email : yup.string().required("Email is required").email("Email is not valid"),
});

const ForgotPassword = ({ open, setOpen, handleClose }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  // const themeMode = theme.palette.mode;
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const [openSuccess, setOpenSuccess] = useState<boolean>(false);
  const [openError, setOpenError] = useState<boolean>(false);
  // const [open, setOpen] = useState<boolean>(false);

  const { mutate: forgotPasswordMutate, isPending } = useForgotPasswordMutataion();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {},
  });

  const handleForgotPassword = async (data: IformInput) => {
    const payload = {
      username: data.username,
      email: data.email,
    };

    forgotPasswordMutate(payload, {
      onSuccess: () => {
        setSuccessMessage("Reset Password Send in Email Successfully.");
        setOpenSuccess(true);
        setOpen(false);
        navigate("/");
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.responseData.details.password
              ? `Password: ${error.response.data.responseData.details.password}`
              : error.response.data.responseData.details
              ? error.response.data.responseData.details
              : `Error occurred while Resetting Password`
          );
          setOpenError(true);
        }
      },
    });
  };

  return (
    <>
      <Dialog open={open} onClose={handleClose}>
        <DialogContent
          sx={{
            width: { xs: 300, sm: 400 },
            textAlign: "center",
            // padding: 3,
            display: "flex",
            flexDirection: "column",
            // gap: 2,
          }}
        >
          <Box mb={1}>
            <img loading="lazy" src={CapitalLogo} alt="Navya Advisors" />
          </Box>

          <Typography
            sx={{
              fontSize: 20,
              fontWeight: 500,
              mb: 1,
              color: theme.palette.secondary.main,
            }}
          >
            Forgot Password
          </Typography>

          <Box mb={1}>
            <img loading="lazy" src={PasswordKey} height={200} width={200} alt="Password Key" />
          </Box>

          <Controller
            name="username"
            control={control}
            defaultValue=""
            rules={{ required: "Username is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                sx={{
                  "& .MuiInputBase-root": {
                    background: theme.palette.background.default,
                  },
                }}
                size="medium"
                variant="filled"
                label="Enter your Username"
                fullWidth
                placeholder="Username"
                error={!!errors.username}
                helperText={errors.username?.message}
              />
            )}
          />
          <Box>
            <Controller
              name="email"
              control={control}
              defaultValue=""
              rules={{ required: "Email is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{
                    "& .MuiInputBase-root": {
                      backgroundColor: theme.palette.background.default,
                    },
                  }}
                  size="medium"
                  variant="filled"
                  label="Enter your Email"
                  fullWidth
                  placeholder="Email"
                  
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              )}
            />
          </Box>

          <RoundedButton
            title1="Confirm"
            onClick1={handleSubmit(handleForgotPassword)}
            loading={isPending}
            disable={isPending}
          />
        </DialogContent>
      </Dialog>
      <SuccessSnackbar
        snackbarOpen={openSuccess}
        setSnackbarOpen={setOpenSuccess}
        message={successMessage}
      />
      <ErrorSnackbar
        snackbarOpen={openError}
        setSnackbarOpen={setOpenError}
        message={errorMessage}
      />
    </>
  );
};

export default ForgotPassword;

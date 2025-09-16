import { useState } from "react";
import * as yup from "yup";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";

import {
  Box,
  Typography,
  TextField,
  IconButton,
  InputAdornment,
  useTheme,
  Dialog,
  DialogContent,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

import NavyaLogo from "../assets/Logo.svg";
import PasswordKey from "../assets/PasswordKey.png";

import RoundedButton from "components/Button/Button";
import ErrorSnackbar from "components/Snackbar/ErrorBar";
import SuccessSnackbar from "components/Snackbar/SuccessBar";

import { useSetNewPasswordMutataion } from "services/loginServices";

interface IformInput {
  username: string;
  password: string;
  newPassword: string;
  confirmPassword: string;
}
const schema = yup.object({
  newPassword: yup
    .string()
    .required("New Password is required")
    .min(8, "Password must be at least 8 characters long")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&])[A-Za-z\d@$!%*?#&]{8,}$/,
      "Password must contain at least one uppercase, lowercase, number, and one special character"
    ),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("newPassword"), null], "Passwords must match")
    .required("Confirm Password is required"),
});

const ResetPasswordModal = ({ open, setOpen, handleClose }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  // const themeMode = theme.palette.mode;

  const [openError, setOpenError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [openSuccess, setOpenSuccess] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [showNewPassword, setShowNewPassword] = useState<boolean>(false);

  const { mutate: passwordMutate, isPending } = useSetNewPasswordMutataion();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {},
  });

  const handleResetPassword = async (data: IformInput) => {
    const payload = {
      password: data?.newPassword,
    };

    passwordMutate(payload, {
      onSuccess: () => {
        setSuccessMessage("Password Reset Successfully.");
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
            width: { xs: 300, sm: 350 },
            textAlign: "center",
            padding: 4,
          }}
        >
          <Box mb={2}>
            <img loading="lazy" src={NavyaLogo} alt="Navya Advisors" />
          </Box>

          <Typography
            sx={{
              fontSize: 20,
              fontWeight: 500,
              mb: 2,
              color: theme.palette.primary.mediumColor,
            }}
          >
            Create Your Password
          </Typography>

          <Box mb={2}>
            <img loading="lazy" src={PasswordKey} alt="Password Key" />
          </Box>

          <Controller
            name="newPassword"
            control={control}
            defaultValue=""
            rules={{ required: "Password is required" }}
            render={({ field }) => (
              <TextField
                {...field}
                sx={{
                  mb: 2,
                  "& .MuiInputBase-root": {
                    background: theme.palette.background.default,
                  },
                }}
                size="medium"
                variant="filled"
                label="Set New Password"
                fullWidth
                placeholder="New Password"
                type={showNewPassword ? "text" : "password"}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowNewPassword((show) => !show)}
                      >
                        {showNewPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                error={!!errors.newPassword}
                helperText={errors.newPassword?.message}
              />
            )}
          />
          <Box>
            <Controller
              name="confirmPassword"
              control={control}
              defaultValue=""
              rules={{ required: "Password is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{
                    "& .MuiInputBase-root": {
                      backgroundColor: theme.palette.background.default,
                    },
                  }}
                  type={showNewPassword ? "text" : "password"}
                  size="medium"
                  variant="filled"
                  label="Confirm New Password"
                  fullWidth
                  placeholder="Re-type New Password"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowNewPassword((show) => !show)}
                        >
                          {showNewPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword?.message}
                />
              )}
            />
          </Box>

          <RoundedButton
            title1="Confirm"
            onClick1={handleSubmit(handleResetPassword)}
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

export default ResetPasswordModal;

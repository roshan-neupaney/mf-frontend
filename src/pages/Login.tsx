import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import {
  Box,
  useTheme,
  TextField,
  Typography,
  IconButton,
  Autocomplete,
  InputAdornment,
  // Button,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";

//assets import
import Logo from "../assets/Logo.svg";

import ForgotPassword from "./ForgotPassword";
import ResetPasswordModal from "./ResetPassword";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";

//react queries hooks
import { useLoginMutation } from "services/loginServices";
import { useGetFiscalYearList } from "services/GeneralParameters/GeneralParametersService";

type LoginData = {
  username: string;
  password: string;
  encodedString?: string;
};

const Login = () => {
  const theme = useTheme();

  const [inputValue, setInputValue] = useState("");
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [fiscalYearList, setFiscalYearList] = useState<any[]>([]);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorSnackbarOpen, setErrorSnackbarOpen] = useState<boolean>(false);
  const [fiscalYear, setFiscalYear] = useState<string | null>(
    "Current Fiscal Year"
  );
  const [successSnackbarOpen, setSuccessSnackbarOpen] =
    useState<boolean>(false);

  const [openForgotPasswordModal, setOpenForgotPasswordModal] =
    useState<boolean>(false);
  const [openResetPasswordModal, setOpenResetPasswordModal] =
    useState<boolean>(false);

  const { data: fiscalYearData } = useGetFiscalYearList();
  const { mutate: authMutate, isPending } = useLoginMutation();

  useEffect(() => {
    const FYList =
      fiscalYearData && fiscalYearData?.length !== 0
        ? fiscalYearData?.map((fy: any) => fy.schema_name)
        : [];

    if (!FYList.includes("Current Fiscal Year")) {
      FYList.unshift("Current Fiscal Year");
    }

    setFiscalYearList(FYList);
  }, [fiscalYearData]);

  const handleLogin = async (e) => {
    e.preventDefault();

    const data: LoginData = {
      username: username,
      password: btoa(password),
    };

    authMutate(data, {
      onSuccess: () => {
        setSuccessSnackbarOpen(true);

        if (fiscalYear !== null && fiscalYear !== "Current Fiscal Year") {
          localStorage.setItem("fiscal_year", fiscalYear);
        }
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          if (error.response.status === 412) {
            setOpenResetPasswordModal(true);
            localStorage.setItem(
              "access_token",
              error.response.data.responseData.access_token
            );
          } else {
            setErrorMsgs(
              error?.response?.data?.detail
                ? error?.response?.data?.detail
                : error?.response?.data?.username
                ? "Username field must not be blank!!"
                : error?.response?.data?.password
                ? "Password field must not be blank!!"
                : error?.response?.data?.responseData?.details
                ? error?.response?.data?.responseData?.details
                : error?.response?.data?.responseData?.detail
                ? error?.response?.data?.responseData?.detail
                : "Error on Login!!"
            );
            setErrorSnackbarOpen(true);
          }
        }
      },
    });
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundColor: theme.palette.primary.light,
      }}
    >
      <SuccessBar
        message={"Logged In Successfully."}
        snackbarOpen={successSnackbarOpen}
        setSnackbarOpen={setSuccessSnackbarOpen}
      />
      <ErrorBar
        message={errorMsgs}
        snackbarOpen={errorSnackbarOpen}
        setSnackbarOpen={setErrorSnackbarOpen}
      />

      <Box
        sx={{
          py: 4,
          px: 8,
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: "400px",
          backgroundColor: "#fff",
          borderRadius: "10px",
        }}
      >
        <Box sx={{ alignSelf: "center" }}>
          <img src={Logo} />
        </Box>
        <Box>
          <Typography
            sx={{ color: theme.palette.secondary.main, fontWeight: 600 }}
          >
            Login to your account
          </Typography>
        </Box>
        <Box>
          <Autocomplete
            options={fiscalYearList || []}
            value={fiscalYear}
            onChange={(event: any, newValue: string | null) => {
              setFiscalYear(newValue);
            }}
            size="small"
            inputValue={inputValue}
            onInputChange={(event, newInputValue) => {
              setInputValue(newInputValue);
            }}
            renderInput={(params) => (
              <TextField
                sx={{ textTransform: "capitalize" }}
                {...params}
                label="Fiscal Year"
              />
            )}
          />
        </Box>
        <Box>
          <TextField
            size="small"
            fullWidth
            type="text"
            label="Username"
            placeholder="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </Box>

        <Box>
          <TextField
            size="small"
            fullWidth
            type={showPassword ? "text" : "password"}
            label="Password"
            placeholder="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword((show) => !show)}>
                    {showPassword ? (
                      <VisibilityOff fontSize="small" />
                    ) : (
                      <Visibility fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Typography
              onClick={() => setOpenForgotPasswordModal(true)}
              sx={{
                fontSize: "14px",
                fontWeight: 600,
                color: theme.palette.secondary.main,
                mt: 0.5,
                cursor: "pointer",
                "&:hover": {
                  backgroundColor: "transparent",
                  textDecoration: "underline",
                },
              }}
            >
              Forgot Password?
            </Typography>
          </Box>
        </Box>
        <Box sx={{ alignSelf: "center" }}>
          <RoundedButton
            title1="Login"
            type="button"
            onClick1={handleLogin}
            loading={isPending}
          />
        </Box>
      </Box>

      <ForgotPassword
        open={openForgotPasswordModal}
        setOpen={setOpenForgotPasswordModal}
        handleClose={() => setOpenForgotPasswordModal(false)}
      />
      <ResetPasswordModal
        open={openResetPasswordModal}
        setOpen={setOpenResetPasswordModal}
        handleClose={() => setOpenResetPasswordModal(false)}
      />
    </Box>
  );
};

export default Login;

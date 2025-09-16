import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

type LoginData = {
  username: string;
  password: string;
};

const loginUser = async (data: LoginData) => {
  const response = await axiosInstance.post(`/api/v1/auth/accounting/login`, data);
  return response.data;
};

export const useLoginMutation = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      localStorage.setItem("access_token", data.responseData.access_token);
      localStorage.setItem("refresh_token", data.responseData.refresh_token);
      localStorage.setItem("UserName", data.meta.user.full_name);
      navigate("/dashboard", { replace: true });
    },
  });
};

//Token Verification
export const usePostVerifyToken = () => {
  const postVerifyToken = async (data) => {
    const response = await axiosInstance.post(
      `/api/v1/auth/admin/token/verify`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: postVerifyToken,
  });
};

//Access Token Generation
export const usePostGenerateAccessToken = () => {
  const accessTokenGenerate = async (data) => {
    const response = await axiosInstance.post(
      `/api/v1/auth/admin/token/refresh`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: accessTokenGenerate,
    onSuccess: (data) => {
      localStorage.setItem("access_token", data.responseData.access_token);
    },
  });
};



// Forgot Password Mutation
export const useForgotPasswordMutataion = () => {
  const forgotPassword = async (data) => {
    const response = await axiosInstance.post(
      `/api/v1/auth/admin/password-reset-request`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: forgotPassword,
  });
};




// Set the New Password
export const useSetNewPasswordMutataion = () => {
  const navigate = useNavigate();
  const SetNewPassword = async (data) => {
    const response = await axiosInstance.post(
      `/api/v1/auth/admin/password-update`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: SetNewPassword,
    onSuccess: (data) => {
      localStorage.setItem("access_token", data.responseData.access_token);
      navigate("/", { replace: true });
    },
  });
};
import { axiosInstance } from "config/axiosInstance";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

//Wallet account Creation
export const usePostCreateWalletAccount = () => {
  const CreateWalletAccount = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/wallets/wallet-entry",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: CreateWalletAccount,
    mutationKey: ["create-wallet"],
  });
};

//Wallet Account Posting
export const useGetPendingWalletList = (
  searchValue: string,
  page: number,
  pageSize: number
) => {
  const getPendingWalletAccount = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/wallets/pending-entries?search=${searchValue}&page=${page}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["pendingwalletList", searchValue, page, pageSize],
    queryFn: getPendingWalletAccount,
    placeholderData: keepPreviousData,
  });
};

//Approve pending wallet list
export const usePostApproveWallet = () => {
  const queryClient = useQueryClient();
  const CreateWalletAccount = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/wallets/pending-entries/approve",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: CreateWalletAccount,
    mutationKey: ["approve-wallet"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingwalletList"] });
    },
  });
};

//Reject pending wallet list
export const usePostRejectWallet = () => {
  const queryClient = useQueryClient();
  const CreateWalletAccount = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/wallets/pending-entries/reject",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: CreateWalletAccount,
    mutationKey: ["reject-wallet"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingwalletList"] });
    },
  });
};

//Wallet Account List
export const useGetWalletAccountList = (
  searchValue: string,
  page: number,
  pageSize
) => {
  const getWalletAccountList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/wallets/approved-wallet-list?search=${searchValue}&page=${page}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["walletaccountlist", searchValue, page, pageSize],
    queryFn: getWalletAccountList,
    placeholderData: keepPreviousData,
  });
};

//Wallet account List without pagination
export const useGetWalletAccList = () => {
  const getWalletAccList = async () => {
    const response = await axiosInstance.get(
      "/accounting/api/v1/wallets/approved-wallet-list?paginate=false"
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["wallet-list"],
    queryFn: getWalletAccList,
  });
};

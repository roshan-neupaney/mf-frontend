import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

// For Getting ALL Unlisted Bond and Debenture Data List
export const useGetAllUnlistedBDList = (
  search: string,
  pageSize: number,
  page_number: number
) => {
  const getAllUnlistedBDList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/transfer-bond/?search=${search}&page=${page_number}&per_page=${pageSize}`
    );
    return response.data;
  };

  return useQuery({
    queryKey: ["GetAllUnlistedBD", page_number, search, pageSize],
    queryFn: getAllUnlistedBDList,
    placeholderData: keepPreviousData,

    // retry: false,
  });
};

// For Creating Unlisted Bond and Debenture Data Transfer
export const useTransferUnlistedBD = () => {
  const queryClient = useQueryClient();
  const createTransferBD = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/parameters/approve-request-transfer-bond/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: createTransferBD,
    mutationKey: ["CreateUnlistedBD"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["GetAllUnlistedBD"] });
    },
  });
};

//Unlisted Bond and Debenture Transfer Posting module
export const useGetPendingBDTransferList = (
  id: string,
  page_no: number,
  pageSize: number
) => {
  const pendingBDTransferList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/approve-pending-transfer-bond/?search=${id}&page=${page_no}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["pendingBDTransferList", id, page_no, pageSize],
    queryFn: pendingBDTransferList,
  });
};

export const usePostUnlistedBDTransferApprove = () => {
  const queryClient = useQueryClient();
  const BDTransferApprove = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/approve-transfer-bond/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: BDTransferApprove,
    mutationKey: ["PostTransferUnlistedBDPosting"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pendingBDTransferList"],
      });
    },
  });
};

export const usePostUnlistedBDTransferReject = () => {
  const queryClient = useQueryClient();
  const BDTransferReject = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/reject-transfer-bond/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: BDTransferReject,
    mutationKey: ["PostTransferUnlistedBDPosting"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pendingBDTransferList"],
      });
    },
  });
};

export const useGetAllBDTransferredList = (
  id: string,
  page_no: number,
  pageSize: number
) => {
  const allBDTransferredList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/list-approve-transfer-bond/?search=${id}&page=${page_no}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["allbdtransferredlist", id, pageSize, page_no],
    queryFn: allBDTransferredList,
  });
};

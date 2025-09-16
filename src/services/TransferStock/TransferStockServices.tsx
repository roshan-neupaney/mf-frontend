import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

// For Getting ALL Unlisted Stock Data List

export const useGetAllUnlistedStockData = (
  search: string,
  pageSize: number,
  page_number: number
) => {
  const getAllUnlistedStockData = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/transfer-share/?search=${search}&page=${page_number}&per_page=${pageSize}`
    );
    return response.data;
  };

  return useQuery({
    queryKey: ["GetAllUnlistedStockData", page_number, search, pageSize],
    queryFn: getAllUnlistedStockData,
    placeholderData: keepPreviousData,

    // retry: false,
  });
};

// For Creating Unlisted Stock Data Transfer
export const useTransferUnlistedStockData = () => {
  const queryClient = useQueryClient();
  const createTransferStockrData = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/parameters/approve-request-transfer-share/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: createTransferStockrData,
    mutationKey: ["CreateUnlistedStockData"],
    onSuccess: () => {queryClient.invalidateQueries({queryKey: ["GetAllUnlistedStockData"],});
    },
  });
};

//Unlisted Stock Transfer Posting module

export const useGetPendingStockTransferList = (
  id: string,
  page_no: number,
  pageSize: number
) => {
  const pendingStockTransferList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/approve-pending-transfer-share/?search=${id}&page=${page_no}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["pendingStockTransferList", id, page_no, pageSize],
    queryFn: pendingStockTransferList,
  });
};

export const usePostUnlistedStockTransferApprove = () => {
  const queryClient = useQueryClient();
  const stockTransferApprove = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/approve-transfer-share/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: stockTransferApprove,
    mutationKey: ["PostTransferUnlistedStockPosting"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pendingStockTransferList"],
      });
    },
  });
};

export const usePostUnlistedStockTransferReject = () => {
  const queryClient = useQueryClient();
  const stockTransferReject = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/reject-transfer-share/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: stockTransferReject,
    mutationKey: ["PostTransferUnlistedStockPosting"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pendingStockTransferList"],
      });
    },
  });
};

export const useGetAllStockTransferredList = (
  id: string,
  page_no: number,
  pageSize: number
) => {
  const allStockTransferredList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/list-approve-transfer-share/?search=${id}&page=${page_no}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["allstocktrasnferredlist", id, pageSize, page_no],
    queryFn: allStockTransferredList,
  });
};

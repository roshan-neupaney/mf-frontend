import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

//Create Bonus Adjustment Entry
export const usePostCreateCloseout = () => {
  const createCloseout = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/stock_transactions/pending-adjustment/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationKey: ["createCloseout"],
    mutationFn: createCloseout,
  });
};

// Approved Bonus Adjusted List
export const useGetClosoutApprovedList = (
  search: any,
  page_No: number,
  page_size: number,
  fromDate: string,
  toDate: string
) => {
  const getapprovedCloseout = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/stock_transactions/adjustment/?page=${page_No}&txn_type=close_out&per_page=${page_size}&search=${search}&from_date=${fromDate}&to_date=${toDate}`
    );
    return response.data;
  };
  return useQuery({
    queryFn: getapprovedCloseout,
    queryKey: [
      "getapprovedCloseout",
      search,
      page_No,
      page_size,
      fromDate,
      toDate,
    ],
    placeholderData: keepPreviousData,
  });
};

//Pending Bonus Adjustment List
export const useGetAllPendingCloseoutList = (
  search: string,
  pageSize: number,
  pageNumber: number,
  fromDate: string,
  toDate: string
) => {
  const getAllPendingCloseoutList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/stock_transactions/pending-adjustment/?search=${search}&page=${pageNumber}&per_page=${pageSize}&txn_type=close_out&from_date=${fromDate}&to_date=${toDate}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: [
      "getAllPendingcloseoutList",
      fromDate,
      toDate,
      search,
      pageNumber,
      pageSize,
    ],
    queryFn: getAllPendingCloseoutList,
    placeholderData: keepPreviousData,
  });
};

//Pending Bonus adjustment approve
export const usePostApproveCloseoutList = () => {
  const queryClient = useQueryClient();
  const PostApproveCloseoutList = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/stock_transactions/pending-adjustment/approve-pending/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: PostApproveCloseoutList,
    mutationKey: ["PostApproveCloseoutList"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["getAllPendingcloseoutList"],
      });
    },
  });
};

//Pending Bonus Adjustment reject
export const usePostRejectCloseout = () => {
  const queryClient = useQueryClient();
  const PostRejectCloseoutList = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/stock_transactions/pending-adjustment/reject-pending/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: PostRejectCloseoutList,
    mutationKey: ["PostRejectCloseoutList"],

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["getAllPendingcloseoutList"],
      });
    },
  });
};

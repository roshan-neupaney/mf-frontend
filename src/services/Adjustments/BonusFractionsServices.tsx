import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

//Create Bonus Adjustment Entry
export const usePostCreateBonusAdjustment = () => {
  const postCreateBonusFractions = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/stock_transactions/pending-adjustment/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationKey: ["postCreateBonusFractions"],
    mutationFn: postCreateBonusFractions,
  });
};

// Approved Bonus Adjusted List
export const useGetBonusAdjustedList = (
  search: any,
  page_No: number,
  page_size: number,
  fromDate: string,
  toDate: string
) => {
  const getBonusFractionsList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/stock_transactions/adjustment/?page=${page_No}&per_page=${page_size}&search=${search}&from_date=${fromDate}&to_date=${toDate}&txn_type=bonus`
    );
    return response.data;
  };
  return useQuery({
    queryFn: getBonusFractionsList,
    queryKey: [
      "getBonusFractionsList",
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
export const useGetAllPendingBonusFractionsList = (
  search: string,
  pageSize: number,
  pageNumber: number,
  fromDate: string,
  toDate: string
) => {
  const getAllPendingBonusFractionsList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/stock_transactions/pending-adjustment/?search=${search}&page=${pageNumber}&per_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&txn_type=bonus`
    );
    return response.data;
  };
  return useQuery({
    queryKey: [
      "getAllPendingBonusFractionsList",
      fromDate,
      toDate,
      search,
      pageNumber,
      pageSize,
    ],
    queryFn: getAllPendingBonusFractionsList,
    placeholderData: keepPreviousData,
  });
};

//Pending Bonus adjustment approve
export const usePostApproveBonusFractionsList = () => {
  const queryClient = useQueryClient();
  const PostApproveBonusFractionsList = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/stock_transactions/pending-adjustment/approve-pending/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: PostApproveBonusFractionsList,
    mutationKey: ["PostApproveBonusFractionsList"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["getAllPendingBonusFractionsList"],
      });
    },
  });
};

//Pending Bonus Adjustment reject
export const usePostRejectBonusFractionList = () => {
  const queryClient = useQueryClient();
  const PostRejectBonusFractionsList = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/stock_transactions/pending-adjustment/reject-pending/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: PostRejectBonusFractionsList,
    mutationKey: ["PostRejectBonusFractionsList"],

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["getAllPendingBonusFractionsList"],
      });
    },
  });
};

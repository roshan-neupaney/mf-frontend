import {
  keepPreviousData,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

export const useFeesAndCommissionCreate = () => {
  const queryClient = useQueryClient();
  const postFeesAndCommissionCreate = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/fees-and-commissions/calculate`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["FeesAndCommissionCreate"],
    mutationFn: postFeesAndCommissionCreate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["FeesAndCommissionCreate"] });
    },
  });
};

export const useFeesAndCommissionConfirm = () => {
  const queryClient = useQueryClient();

  const postFeesAndCommissionCreate = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/fees-and-commissions/confirm`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["FeesAndCommissionCreate"],
    mutationFn: postFeesAndCommissionCreate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["FeesAndCommissionCreate"] });
    },
  });
};
const getFessAndCommissionData = async (
  pageNo: number,
  start_date: string,
  end_date: string,
  id: any,
  pageSize: number
) => {
  const response = await axiosInstance.get(
    `/accounting/api/v1/fees-and-commissions/list-pending?from_date=${start_date}&page=${pageNo}&to_date=${end_date}&search=${id}&per_page=${pageSize}`
  );
  return response.data;
};
export const useFessAndCommissionData = (
  page_number: number,
  start_date: string,
  end_date: string,
  id: any,
  pageSize: number
) => {
  return useQuery({
    queryKey: [
      "FeesAndCommissionCreate",
      page_number,
      start_date,
      end_date,
      id,
      pageSize,
    ],
    queryFn: () =>
      getFessAndCommissionData(page_number, start_date, end_date, id, pageSize),
    placeholderData: keepPreviousData,
    // retry: false,
  });
};

export const usePostApprovePendingFessAndCommission = () => {
  const queryClient = useQueryClient();
  const ApproveFessAndCommission = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/fees-and-commissions/approve",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: ApproveFessAndCommission,
    mutationKey: ["FeesAndCommissionCreate"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["FeesAndCommissionCreate"] });
    },
  });
};

export const usePostARejectPendingFessAndCommission = () => {
  const queryClient = useQueryClient();
  const RejectFessAndCommission = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/fees-and-commissions/reject",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: RejectFessAndCommission,
    mutationKey: ["FeesAndCommissionCreate"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["FeesAndCommissionCreate"] });
    },
  });
};

const getFessAndCommissionDataApproved = async (
  pageNo: number,
  start_date: string,
  end_date: string,
  pageSize: number
) => {
  const response = await axiosInstance.get(
    `/accounting/api/v1/fees-and-commissions/list-approved?from_date=${start_date}&page=${pageNo}&to_date=${end_date}&per_page=${pageSize}`
  );
  return response.data;
};

export const useFessAndCommissionDataApproved = (
  page_number: number,
  start_date: string,
  end_date: string,
  pageSize: number
) => {
  return useQuery({
    queryKey: [
      "FeesAndCommissionCreate",
      page_number,
      start_date,
      end_date,
      pageSize,
    ],
    queryFn: () =>
      getFessAndCommissionDataApproved(
        page_number,
        start_date,
        end_date,
        pageSize
      ),
    placeholderData: keepPreviousData,
    // retry: false,
  });
};

const getFessAndCommissionPopUpData = async () => {
  const response = await axiosInstance.get(
    `/accounting/api/v1/fees-and-commissions/list-pending`
  );
  return response.data;
};
export const useFessAndCommissionPopUpData = () => {
  return useQuery({
    queryKey: ["FeesAndCommissionCreate"],
    queryFn: () => getFessAndCommissionPopUpData(),
    placeholderData: keepPreviousData,
    // retry: false,
  });
};

//fees and commission date values
export const useGetFeesDateRange = () => {
  const getFeesCalcDateRange = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/fees-and-commissions/date-values`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["date-range"],
    queryFn: () => getFeesCalcDateRange(),
    placeholderData: keepPreviousData,
  });
};

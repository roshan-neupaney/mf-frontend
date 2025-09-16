import { axiosInstance } from "config/axiosInstance";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// For creating General Parameter Data
export const usePatchAutoBookFees = () => {
  const queryClient = useQueryClient();
  const patchAutoBookFees = async (data: any) => {
    const response = await axiosInstance.patch(
      "/accounting/api/v1/parameters/annual-operating-fees/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: patchAutoBookFees,
    mutationKey: ["autobookdatacreate"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["autobookdata"] });
    },
  });
};

export const useGetAutoBookingData = () => {
  const getAutoBookingData = async () => {
    const response = await axiosInstance.get(
      "/accounting/api/v1/parameters/annual-operating-fees/"
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["autobookdata"],
    queryFn: getAutoBookingData,
    retry: false,
  });
};

//Auto Booking Calculation before Dayclose
export const usePostAutoBookCaculate = () => {
  const queryClient = useQueryClient();
  const autoBookCalculate = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/parameters/auto-booking/auto-book/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: autoBookCalculate,
    mutationKey: ["autobook_calculate"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["autobook_bydate"] });
    },
  });
};

//Auto book Close list By Date
export const useGetAutoBookDataByDate = (startDate: string) => {
  const getAutoBooKData = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/auto-booking/by-date/${startDate}/`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["autobook-bydate", startDate],
    queryFn: getAutoBooKData,
    retry: false,
  });
};

//Pending Auto book Close list
export const useGetAutoBookPendingData = (
  page: number,
  pageSize: number,
  startDate: string,
  endDate: string,
  filterType: string
) => {
  const getAutoBookPendingData = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/auto-booking/pending-charges/?page=${page}&page_size=${pageSize}&auto_book_type=${filterType}&date_from=${startDate}&date_to=${endDate}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: [
      "pending_autobook",
      page,
      pageSize,
      filterType,
      startDate,
      endDate,
    ],
    queryFn: getAutoBookPendingData,
    retry: false,
  });
};

// Approve and Reject pending auto book calculation
export const usePostAutoBookApproveReject = () => {
  const queryClient = useQueryClient();
  const approveRejectPendingData = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/parameters/auto-booking/perform-action/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: approveRejectPendingData,
    mutationKey: ["autobook_approve_reject"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending_autobook"] });
    },
  });
};

//Auto Book approved list
export const useGetAutoBookList = (
  page: number,
  pageSize: number,
  startDate: string,
  endDate: string,
  filterType: string
) => {
  const getAutoBookList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/auto-booking/approved-charges/?page=${page}&page_size=${pageSize}&auto_book_type=${filterType}&date_from=${startDate}&date_to=${endDate}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["autobook_list", page, pageSize, filterType, startDate, endDate],
    queryFn: getAutoBookList,
  });
};

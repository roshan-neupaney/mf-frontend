import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

// Post Unit SIP Allotment
export const usePostCreateUnitSIPAllotment = () => {
  const createUnitSIPAllotment = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/accounting/admin-allotment-entry/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: createUnitSIPAllotment,
    mutationKey: ["unitsipallotment"],
  });
};

// Get Unit SIP Allotment last allotment date
export const useGetUnitSIPLastAllotmentDate = () => {
  const getUnitSIPAllotmentLastAllotmentDate = async () => {
    const response = await axiosInstance.get(
      "/accounting/api/v1/accounting/last-allotment-date/"
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["UnitSIPAllotmentLastAllotmentDate"],
    queryFn: getUnitSIPAllotmentLastAllotmentDate,
    retry: false,
    placeholderData: keepPreviousData,
  });
};

// Get Admin Allotment Posting Data List
export const useGetUnitSIPAllotmentPostingData = (
  pageIndex: number,
  pageSize: number,
  fromDate: string,
  toDate: string
) => {
  const getUnitSIPAllotmentPostingData = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/accounting/admin-allotment-pending-list/?page=${pageIndex}&per_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: [
      "unitsipallotmentpostingdata",
      pageIndex,
      pageSize,
      fromDate,
      toDate,
    ],
    queryFn: getUnitSIPAllotmentPostingData,
    retry: false,
    placeholderData: keepPreviousData,
  });
};

// Accounting Admin Allotment Accept
export const usePostUnitSIPAllotmentAccept = () => {
  const queryClient = useQueryClient();
  const postUnitSIPAllotmentAccept = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/accounting/admin-allotment-post/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: postUnitSIPAllotmentAccept,
    mutationKey: ["unitsipallotmentaccept"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["unitsipallotmentpostingdata"],
      });
    },
  });
};

// Accounting Admin Allotment Reject
export const usePostUnitSIPAllotmentReject = () => {
  const queryClient = useQueryClient();
  const postUnitSIPAllotmentReject = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/accounting/admin-allotment-reject/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: postUnitSIPAllotmentReject,
    mutationKey: ["unitsipallotmentreject"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["unitsipallotmentpostingdata"],
      });
    },
  });
};

// Get Unit SIP Allotment List
export const useGetUnitSIPAllotmentList = (
  pageIndex: number,
  pageSize: number,
  fromDate: string,
  toDate: string
) => {
  const getUnitSIPAllotmentList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/accounting/admin-allotment-posted-list/?page=${pageIndex}&per_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["unitsipallotmentlist", pageIndex, pageSize, fromDate, toDate],
    queryFn: getUnitSIPAllotmentList,
    retry: false,
    placeholderData: keepPreviousData,
  });
};

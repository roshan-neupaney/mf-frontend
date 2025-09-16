import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

export const useGetListedUnlistedBDList = (status?: boolean) => {
  const getListedUnlistedBD = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/bonds/bond-list-filtered/?is_listed=${status}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["listed-unlisted-bd", status],
    queryFn: getListedUnlistedBD,
    placeholderData: keepPreviousData,
  });
};

//IPO Bond Creation
export const usePostBDIPOCreate = () => {
  const postIPOCreate = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/ipo-bond/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-ipo-create"],
    mutationFn: postIPOCreate,
  });
};

//List of Pending IPO BD List
export const useGetPendingIPOList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getPendingIPOBD = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/ipo-bond/list-pending/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["pending-bd-ipo", page, pageSize, fromDate, toDate, search],
    queryFn: getPendingIPOBD,
    placeholderData: keepPreviousData,
  });
};

//BD IPO entry for approval
export const useApprovePendingBDIPO = () => {
  const queryClient = useQueryClient();
  const postIPOCreate = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/ipo-bond/approve-pending/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-ipo-create"],
    mutationFn: postIPOCreate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bd-ipo"] });
    },
  });
};

//List of BD IPO for Allotment
export const useGetBDIPOApprovedList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getPendingIPOBD = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/ipo-bond/list-ipo-not-allotted/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["approved-bd-ipo", page, pageSize, fromDate, toDate, search],
    queryFn: getPendingIPOBD,
    placeholderData: keepPreviousData,
  });
};

//IPO Bond Creation
export const usePatchAllotBDIPO = () => {
  const queryClient = useQueryClient();

  const allotIPO = async (data) => {
    const response = await axiosInstance.patch(
      `/accounting/api/v1/ipo-bond/allotted-approve-pending/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-ipo-allot"],
    mutationFn: allotIPO,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approved-bd-ipo"] });
    },
  });
};

//List of BD IPO for Allotment Approval
export const useGetBDIPOPendingAllotmentList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getPendingIPOBDAllotment = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/ipo-bond/list-allotted-approve-pending/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: [
      "pending-bd-allotment",
      page,
      pageSize,
      fromDate,
      toDate,
      search,
    ],
    queryFn: getPendingIPOBDAllotment,
    placeholderData: keepPreviousData,
  });
};

//BD IPO entry for approval
export const useApprovePendingBDIPOAllotment = () => {
  const queryClient = useQueryClient();
  const approveIPOAllotment = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/ipo-bond/final-ipo-approve/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-ipo-allotment-approve"],
    mutationFn: approveIPOAllotment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bd-allotment"] });
    },
  });
};

//List of BD IPO for Allotment Approval
export const useGetBDIPOAllotedList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getIPOBDAlloted = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/ipo-bond/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: [
      "pending-bd-alloted-list",
      page,
      pageSize,
      fromDate,
      toDate,
      search,
    ],
    queryFn: getIPOBDAlloted,
    placeholderData: keepPreviousData,
  });
};

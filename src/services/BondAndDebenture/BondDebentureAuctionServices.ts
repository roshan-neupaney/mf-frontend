import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

//Auction Bond Creation
export const usePostBDAuctionCreate = () => {
  const postAuctionCreate = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/bond-auction/create/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-auction-create"],
    mutationFn: postAuctionCreate,
  });
};

//List of Pending Auction BD List
export const useGetPendingBDAuctionList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getPendingAuctionBD = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/bond-auction/list-pending/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["pending-bd-auction", page, pageSize, fromDate, toDate, search],
    queryFn: getPendingAuctionBD,
    placeholderData: keepPreviousData,
  });
};

//BD Auction entry for approval
export const useApprovePendingBDAuction = () => {
  const queryClient = useQueryClient();
  const postAuctionCreate = async (data) => {
    const response = await axiosInstance.post(
      `accounting/api/v1/bond-auction/approve-pending/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-auction-approve"],
    mutationFn: postAuctionCreate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bd-auction"] });
    },
  });
};
//BD Auction entry for rejection
export const useRejectPendingBDAuction = () => {
  const queryClient = useQueryClient();
  const postAuctionCreate = async (data) => {
    const response = await axiosInstance.post(
      `accounting/api/v1/bond-auction/reject-pending/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-auction-reject"],
    mutationFn: postAuctionCreate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bd-auction"] });
    },
  });
};

//List of BD Auction for Allotment
export const useGetBDAuctionApprovedList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getPendingAuctionBD = async () => {
    const response = await axiosInstance.get(
      `accounting/api/v1/bond-auction/list-non-allotted-auction-pending/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["approved-bd-auction", page, pageSize, fromDate, toDate, search],
    queryFn: getPendingAuctionBD,
    placeholderData: keepPreviousData,
  });
};

//Auction Bond Creation
export const usePatchAllotBDAuction = () => {
  const queryClient = useQueryClient();

  const allotAuction = async (data) => {
    const response = await axiosInstance.patch(
      `accounting/api/v1/bond-auction/allotted-auction/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-auction-allot"],
    mutationFn: allotAuction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approved-bd-auction"] });
    },
  });
};

//List of BD Auction for Allotment Approval
export const useGetBDAuctionPendingAllotmentList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getPendingAuctionBDAllotment = async () => {
    const response = await axiosInstance.get(
      `accounting/api/v1/bond-auction/list-allotted-auction-pending/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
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
    queryFn: getPendingAuctionBDAllotment,
    placeholderData: keepPreviousData,
  });
};

//BD Auction entry for approval
export const useApprovePendingBDAuctionAllotment = () => {
  const queryClient = useQueryClient();
  const approveAuctionAllotment = async (data) => {
    const response = await axiosInstance.post(
      `accounting/api/v1/bond-auction/approve-allotted-pending/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-auction-allotment-approve"],
    mutationFn: approveAuctionAllotment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bd-allotment"] });
    },
  });
};
export const useRejectPendingBDAuctionAllotment = () => {
  const queryClient = useQueryClient();
  const rejectAuctionAllotment = async (data) => {
    const response = await axiosInstance.post(
      `accounting/api/v1/bond-auction/allotted-reject/`,
      data
    );
    return response.data;
  };

  return useMutation({
    mutationKey: ["bond-auction-allotment-approve"],
    mutationFn: rejectAuctionAllotment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending-bd-allotment"] });
    },
  });
};

//List of BD Auction for Allotment Approval
export const useGetBDAuctionAllotedList = (
  page: number,
  pageSize: number,
  fromDate: string,
  toDate: string,
  search: string
) => {
  const getAuctionBDAlloted = async () => {
    const response = await axiosInstance.get(
      `accounting/api/v1/bond-auction/list/?page=${page}&page_page=${pageSize}&from_date=${fromDate}&to_date=${toDate}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: [
      "auction-bd-alloted-list",
      page,
      pageSize,
      fromDate,
      toDate,
      search,
    ],
    queryFn: getAuctionBDAlloted,
    placeholderData: keepPreviousData,
  });
};

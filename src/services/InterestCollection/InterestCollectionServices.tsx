import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";
import { useMutation } from "@tanstack/react-query";

// For Getting Interest Collection Data List
const getInterestCollectionData = async (
  fromDate: string,
  toDate: string,
  interest: string,
  pageNo: number,
  id: any,
  pageSize: number
) => {
  const response = await axiosInstance.get(
    `accounting/api/v1/fix-deposit/interest-collection/?interest_type=${interest}&page=${pageNo}&search=${id}&from_date=${fromDate}&to_date=${toDate}&per_page=${pageSize}`
  );
  return response.data;
};

export const useGetInterestCollectionData = (
  fromDate: string,
  toDate: string,
  interest_type: string,
  page_no,
  id: any,
  pageSize
) => {
  return useQuery({
    queryKey: [
      "GetInterestCollection",
      fromDate,
      toDate,
      interest_type,
      page_no,
      id,
      pageSize,
    ],
    queryFn: () =>
      getInterestCollectionData(
        fromDate,
        toDate,
        interest_type,
        page_no,
        id,
        pageSize
      ),
    placeholderData: keepPreviousData,
  });
};

const getBankDetailData = async () => {
  const response = await axiosInstance.get(
    `/accounting/api/v1/parameters/bank-list/`
  );
  return response.data;
};
export const useGetBankDetailData = () => {
  return useQuery({
    queryKey: ["GetBankDetail"],
    queryFn: () => getBankDetailData(),
  });
};

// For Creating Interest Collection Adjustment
export const usePatchInterestCollectionData = () => {
  const queryClient = useQueryClient();

  const createInterestCollectionData = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/fix-deposit/interest-collection-adjustment/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: createInterestCollectionData,
    mutationKey: ["GetInterestCollection"],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["GetInterestCollection"] });
      // queryClient.invalidateQueries({ queryKey: ["fixedDeposit"] });
    },
  });
};

// Interest Collection Posting Module
export const useGetInterestCollectionPostingList = (
  fromDate: string,
  toDate: string,
  interest_type: string,
  page_no: number,
  id: any,
  pageSize: number
) => {
  const getInterestCollectionPostingList = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/fix-deposit/list-pending-approve-interest-collection/?interest_type=${interest_type}&page=${page_no}&search=${id}&from_date=${fromDate}&to_date=${toDate}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryFn: getInterestCollectionPostingList,
    queryKey: [
      "InterestCollectionPostingList",
      fromDate,
      toDate,
      interest_type,
      page_no,
      id,
      pageSize,
    ],
  });
};

export const usePostApproveInterestCollectionPosting = () => {
  const queryClient = useQueryClient();
  const ApproveInterestCollectionPosting = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/fix-deposit/approve-pending-interest-collection/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: ApproveInterestCollectionPosting,
    mutationKey: ["approveInterestCollectionPostingList"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["InterestCollectionPostingList"],
      });
    },
  });
};

export const usePostRejectInterestCollectionPosting = () => {
  const queryClient = useQueryClient();
  const RejectInterestCollectionPosting = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/fix-deposit/reject-pending-interest-collection/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: RejectInterestCollectionPosting,
    mutationKey: ["rejectInterestCollectionPostingList"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["InterestCollectionPostingList"],
      });
    },
  });
};

const getInterestCollectionPostingList = async (
  fromDate: string,
  toDate: string,
  interest_type: string,
  page_no: number,
  id: any,
  pageSize: number
) => {
  const response = await axiosInstance.get(
    `/accounting/api/v1/fix-deposit/list-approve-interest-collection/?interest_type=${interest_type}&page=${page_no}&search=${id}&from_date=${fromDate}&to_date=${toDate}&per_page=${pageSize}`
  );
  return response.data;
};

export const useGetApprovedInterestCollectionList = (
  fromDate: string,
  toDate: string,
  interest_type: string,
  page_no: number,
  id: any,
  pageSize: number
) => {
  return useQuery({
    queryKey: [
      "InterestCollectionApprovedList",
      fromDate,
      toDate,
      interest_type,
      page_no,
      id,
      pageSize,
    ],
    queryFn: () =>
      getInterestCollectionPostingList(
        fromDate,
        toDate,
        interest_type,
        page_no,
        id,
        pageSize
      ),
    placeholderData: keepPreviousData,
  });
};

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

// Get the LTP Update data
export const useGetLTPUpdate = (page_no, symbol, pageSize) => {
  const getLTPUpdate = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/ltp/?page=${page_no}&symbol=${symbol}&per_page=${pageSize}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["ltpupdate", page_no, symbol, pageSize],
    queryFn: getLTPUpdate,
    placeholderData: keepPreviousData,
  });
};

// Post the LTP Upload data File
export const usePostLTPUpload = () => {
  const queryClient = useQueryClient();
  const postLTPUpload = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/file-upload/`,
      data,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  };
  return useMutation({
    mutationKey: ["LTPFileUpload"],
    mutationFn: postLTPUpload,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pendingltpupdatelist"],
      });
    },
  });
};

//LTP Update posting module
export const useGetPendingLTPUpdateList = (page_no, symbol, pageSize, filterType) => {
  const getPendingLTPlist = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/list-approve-pending-ltp/?page=${page_no}&symbol=${symbol}&per_page=${pageSize}&filter_type=${filterType}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["pendingltpupdatelist", page_no, symbol, pageSize, filterType],
    queryFn: getPendingLTPlist,
    placeholderData: keepPreviousData,
  });
};
export const usePostApproveLTPUpdatePosting = () => {
  const queryClient = useQueryClient();
  const ApproveLTPUpdatePosting = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/approve-pending-ltp/`,
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: ApproveLTPUpdatePosting,
    mutationKey: ["approveltp"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pendingltpupdatelist"],
      });
    },
  });
};

// export const usePostRejectLTPUpdatePosting = () => {
//   const queryClient = useQueryClient();
//   const RejectLTPUpdatePosting = async (data: any) => {
//     const response = await axiosInstance.post(
//       `/accounting/api/v1/parameters/ltp/reject-pending/`,
//       data
//     );
//     return response.data;
//   };
//   return useMutation({
//     mutationFn: RejectLTPUpdatePosting,
//     mutationKey: ["rejectltpupdate"],
//     onSuccess: () => {
//       queryClient.invalidateQueries({
//         queryKey: ["pendingFixedDeposit"],
//       });
//     },
//   });
// };

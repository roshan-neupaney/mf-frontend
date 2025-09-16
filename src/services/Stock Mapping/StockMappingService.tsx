import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

//Get all stock transaction details end points
const getAllStockMappingList = async () => {
  const response = await axiosInstance.get(
    "/accounting/api/v1/parameters/stocks/"
  );
  return response.data.responseData;
};
export const useGetAllStockMappingList = () => {
  return useQuery({
    queryKey: ["getAllStockMappingList"],
    queryFn: getAllStockMappingList,
  });
};

export const useGetStockMappingListDate = (
  pageNo: number,
  pageSize: number,
  search: string,
) => {
  const getStockMappingListID = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/parameters/stocks/?page=${pageNo}&per_page=${pageSize}&search=${search}`
    );
    return response.data;
  };
  return useQuery({
    queryFn: () => getStockMappingListID(),
    queryKey: ["getAllStockMappingList", pageNo, pageSize, search],
    placeholderData: keepPreviousData,
    // enabled: !!id,
  });
};

export const usePostCreateStock = () => {
  const postCreateStock = async (data) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/stocks/`,
      data
    );
    return response.data.responseData;
  };

  return useMutation({
    mutationKey: ["createStockTransaction"],
    mutationFn: postCreateStock,
    retry: false,
  });
};

//Patch parameters Stock List Services
export const usePatchStockDetails = (id: number) => {
  const queryClient = useQueryClient();
  const PatchPatchStockDetails = async (data: any) => {
    const response = await axiosInstance.patch(
      `/accounting/api/v1/parameters/stocks/${id}/`,
      data
    );
    return response.data.responseData;
  };
  return useMutation({
    mutationFn: PatchPatchStockDetails,
    mutationKey: ["getAllStockMappingList", id],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getAllStockMappingList"] });
    },
  });
};

//For deleting stock mapping list
export const useDeleteStockDetails = (id: number) => {
  const queryClient = useQueryClient();
  const deleteStockDetails = async (data: any) => {
    const response = await axiosInstance.delete(
      `/accounting/api/v1/parameters/stocks/${id}/`,
      data
    );
    return response.data.responseData;
  };
  return useMutation({
    mutationFn: deleteStockDetails,
    mutationKey: ["getAllStockMappingList", id],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getAllStockMappingList"] });
    },
  });
};

// posting modal
export const usePostStockAndBondPostingList = () => {
  const queryClient = useQueryClient();
  const postStockAndBondPostingList = async (data: any) => {
    const response = await axiosInstance.post(
      `/accounting/api/v1/parameters/stocks/`,
      data
    );
    return response.data.responseData;
  };
  return useMutation({
    mutationFn: postStockAndBondPostingList,
    mutationKey: ["postStockAndBondPostingList"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["postStockAndBondPostingList"],
      });
    },
  });
};

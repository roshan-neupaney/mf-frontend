import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

// For Getting Batch Transaction Uploaded Data List
export const useGetImportBatchTransactionList = (
  broker_code: number,
  stock_symbol: string,
  page_no: number,
  pageSize: number,
  trxnType: string
) => {
const getImportBatchTransactionList = async () => {
  const response = await axiosInstance.get(
    `/accounting/api/v1/batch-update/stock-bond-confirm-update/?broker_code=${broker_code}&symbol=${stock_symbol}&page=${page_no}&per_page=${pageSize}&txn_type=${trxnType}`
  );
  return response.data;
};

  return useQuery({
    queryKey: ["ImportBatchTransactionList", broker_code, stock_symbol, page_no, pageSize, trxnType],
    queryFn: getImportBatchTransactionList,
    retry: false,
  });
};

// For Creating Batch Transaction Data by uploading file
export const usePatchBatchTransaction = () => {
  const PatchBatchTransaction = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/batch-update/stock-bond-confirm-update/",
      data
    );
    return response.data;
  };
  return useMutation({
    mutationFn: PatchBatchTransaction,
    mutationKey: ["BatchTransactionCreate"],
  });
};

// For Approving Batch Transaction Data
export const usePatchBatchTransactionApproved = () => {
  const queryClient = useQueryClient();
  const PatchBatchTransactionApproved = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/batch-update/stock-bond-approved/",
      data,
      // {
      //   headers: {
      //     "Content-Type": "multipart/form-data",
      //   },
      // }
    );
    return response.data;
  };
  return useMutation({
    mutationFn: PatchBatchTransactionApproved,
    mutationKey: ["BatchTransactionApproved"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["ImportBatchTransactionList"],
      });
    },
  });
};

// For setting the attached file
export const useSetBatchTransactionFile = () => {
  const queryClient = useQueryClient();
  const setBatchTransactionFile = async (data: any) => {
    const response = await axiosInstance.post(
      "/accounting/api/v1/batch-update/stock-bond-approved/file/",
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
    mutationFn: setBatchTransactionFile,
    mutationKey: ["BatchTransactionFile"],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["ImportBatchTransactionList"],
      });
    },
  });
}


// Batch Import Broker List 
export const useGetBatchImportBrokerList = () => {
  const getBatchImportBrokerList = async () => {
    const response = await axiosInstance.get(
      "/accounting/api/v1/parameters/broker-list?approval_list=true"
    );
    return response.data;
  };

  return useQuery({
    queryKey: ["BatchImportBrokerList"],
    queryFn: getBatchImportBrokerList,
    retry: false,
  });
};

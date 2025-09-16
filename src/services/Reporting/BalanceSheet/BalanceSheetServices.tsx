import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

export const useGetBalanceSheet = (toDate: string) => {
  const getBalanceSheet = async () => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/reporting/balance-sheet/?to_date=${toDate}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["incone_expense", toDate],
    queryFn: getBalanceSheet,
  });
};

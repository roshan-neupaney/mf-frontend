import { skipToken, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

export const useGetIncomeExpenseStatement = (
  fromDate: string,
  toDate: string
) => {
  const getIncomeExpenses = async (fromDate: string, toDate: string) => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/reporting/net-income-expenses/?from_date=${fromDate}&to_date=${toDate}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["incone_expense", fromDate, toDate],
    queryFn:
      fromDate !== "" && toDate !== ""
        ? () => getIncomeExpenses(fromDate, toDate)
        : skipToken,
  });
};

export const useGetNAVIncomeExpenseStatement = (
  year: string,
  month: string
) => {
  const getNAVIncomeExpenses = async (year: string, month: string) => {
    const response = await axiosInstance.get(
      `/accounting/api/v1/reporting/net-income-expenses/?year=${year}&month=${month}`
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["getNAVIncomeExpenses", year, month],
    queryFn: () => getNAVIncomeExpenses(year, month),
  });
};

export const useGetStartEndDate = () => {
  const getStartEndDate = async () => {
    const response = await axiosInstance.get(
      "/accounting/api/v1/reporting/date-filter-values/"
    );
    return response.data;
  };
  return useQuery({
    queryKey: ["getStartEndDate"],
    queryFn: getStartEndDate,
  });
};

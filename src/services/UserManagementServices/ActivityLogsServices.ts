import { useQuery } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

export const useGetActivityLogs = (page: number) => {
  const getActivityLogs = async () => {
    const response = await axiosInstance.get(
      // `/master-log/?format=json`
      // `/master-log/api/logs/?format=json&page=${page}&limit=${pageSize}`
      `/master-log/api/logs/?format=json&page=${page}`
    );
    return response.data;
  };

  return useQuery({
    queryKey: ["activityLogs", page],
    queryFn: getActivityLogs,
  });
};

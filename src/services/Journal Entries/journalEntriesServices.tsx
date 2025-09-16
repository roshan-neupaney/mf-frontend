import { useMutation } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";

const postJournalEntry = async (data) => {
  const response = await axiosInstance.post(
    "/accounting/api/v1/accounting/journals/",data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }

  );

  return response.data;
};

export const useJournalEntriesMutation = () => {
  return useMutation({
    mutationFn: postJournalEntry,
  });
};

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance"


// Get the Stock Summary Data List
export const useStockSummary = (
    fromDate: string,
    toDate: string,
    pagination: number,
    brokerCode: string,
    TxnType: string,
    pageSize: number,
    search: string,
) => {
const getStockSummaryList = async () => {
    const response = await axiosInstance.get(`/accounting/api/v1/stock_transactions/all-stock-purchase/?from_date=${fromDate}&to_date=${toDate}&page=${pagination}&broker_code=${brokerCode}&txn_type=${TxnType}&per_page=${pageSize}&search=${search}`);
    return response.data;
}
    return useQuery({
        queryKey: ["GetStockPurchaseSummary", fromDate, toDate, pagination, brokerCode, TxnType, pageSize, search],
        queryFn: () =>  getStockSummaryList(),
        placeholderData: keepPreviousData,
    })
}


import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { axiosInstance } from "config/axiosInstance";


// Get the list of broker payable receivable
export const useGetBrokerPayableReceivable = (
    fromDate: string,
    toDate: string,
    pagination: number,
    brokerCode: string,
    TxnType: string,
    pageSize: number
) => {
const getBrokerPayableReceivable = async () => {
    const response = await axiosInstance.get(`/accounting/api/v1/stock_transactions/all-stock-purchase/?is_settlement=false&from_date=${fromDate}&to_date=${toDate}&page=${pagination}&broker_code=${brokerCode}&txn_type=${TxnType}&per_page=${pageSize}`);
    return response.data;
}
        return useQuery({
            queryKey: ['GetBrokerPayableReceivable', fromDate, toDate, pagination, brokerCode, TxnType, pageSize],
            queryFn: () => getBrokerPayableReceivable(),
            placeholderData: keepPreviousData,
            retry: false,
        })
    }

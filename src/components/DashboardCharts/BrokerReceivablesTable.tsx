import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import ReceiptTable from "components/Table/TanstackTable";
import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { useGetBrokerPayableReceivable } from "services/Dashboard/BrokerPayableReceivableService";

type BrokerReceivableDataType = {
  transaction_date: string;
  broker_name: string;
  total_amount: number;
  settlement_date: string;
  stock_code: string;
  days_past_due_date: number;
};

const BrokerReceivablesTable = () => {
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: BrokerReceivableData } = useGetBrokerPayableReceivable(
    "",
    "",
    pagination.pageIndex + 1,
    "",
    "sell",
    pageSize
  );

  const isDataAvailable =
    BrokerReceivableData?.responseData?.results?.length > 0;

  const totalPageCount = Math.ceil(
    BrokerReceivableData?.responseData?.count / pageSize
  );

  useEffect(() => {
    if (BrokerReceivableData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (BrokerReceivableData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [BrokerReceivableData]);

  const BrokerReceivableTableHeaders: ColumnDef<BrokerReceivableDataType>[] = [
    {
      header: "Transaction Date",
      accessorKey: "transaction_date",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original.transaction_date.split("T")[0]}
          </Typography>
        );
      },
      footer: () => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>
            Total
          </Typography>
        );
      },
    },
    {
      header: "Broker / Stock Code",
      accessorKey: "broker_name",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original?.broker_name === "N/A" || data.row.original?.broker_name === "Unknown" ? data.row.original?.stock_code : data.row.original?.broker_name}
          </Typography>
        );
      },
    },
    {
      header: "Amount",
      accessorKey: "total_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original?.total_amount.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
      // footer: (info) => {
      //     const total = info.table.getRowModel().rows.reduce((sum, row) => (row.getValue(info.column.id) as number) + sum, 0)
      //     return (
      //         <Typography
      //         sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
      //         >
      //         {total.toLocaleString("en-US", {
      //             minimumFractionDigits: 2,
      //             maximumFractionDigits: 2,
      //         })}
      //         </Typography>
      //     )
      // }
      footer: ({ table }) => {
        const totalQuantity = table.options.data.reduce(
          (acc, val) => acc + val.total_amount,

          0
        );
        return (
          <Typography
            textAlign="left"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
            }}
          >
            {totalQuantity.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
    },
    {
      header: "Settlement Date",
      accessorKey: "settlement_date",
      cell: (data) => {
        const TrsansactionDate = new Date(data.row.original?.transaction_date);
        TrsansactionDate.setDate(TrsansactionDate.getDate() + 3);
        const SettlementDate = TrsansactionDate.toISOString().split("T")[0];
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {SettlementDate}
          </Typography>
        );
      },
    },
    {
      header: "Days Past Due Date",
      accessorKey: "days_past_due_date",
      cell: (data) => {
        const transactionDate = new Date(data.row.original?.transaction_date);
        const settlementDate = transactionDate.setDate(
          transactionDate.getDate() + 3
        );
        const today = new Date();
        const diffInDays = Math.ceil(
          (today.getTime() - new Date(settlementDate).getTime()) /
            (1000 * 60 * 60 * 24)
        );
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "center",
              color: diffInDays > 0 ? "red" : "blue",
            }}
          >
            {diffInDays > 0 ? diffInDays : 0}
          </Typography>
        );
      },
    },
  ];
  return (
    <>
      {isDataAvailable && (
        <Box
          sx={{
            mt: 2,
            border: "2px solid #D4D4D4",
            borderRadius: "15px",
            p: 2,
          }}
        >
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 500,
            }}
          >
            Broker Receivables
          </Typography>

          <Box>
            <ReceiptTable
              columns={BrokerReceivableTableHeaders}
              data={BrokerReceivableData?.responseData?.results ?? []}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
              isFooter={true}
            />
          </Box>
        </Box>
      )}
    </>
  );
};

export default BrokerReceivablesTable;

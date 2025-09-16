import { Box, Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

type ReconcileData = {
  upload_date: string;
  transaction_id: string;
  amount: number;
  status: string;
};

export const ReconcileTableHeader: ColumnDef<ReconcileData>[] = [
  //   {
  //     header: "Selection",
  //     accessorKey: "sn",
  //     cell: ({ row }) => (
  //       <input
  //         type="checkbox"
  //         checked={selectedTransactions.some((r) => r.id === row.original.id)}
  //         onChange={() => handleRowSelect(row.original)}
  //       />
  //     ),
  //   },
  {
    header: "Date",
    accessorKey: "upload_date",
    cell: (data) => {
      return (
        <Typography>
          {data?.row?.original?.upload_date?.split("T")[0]}
        </Typography>
      );
    },
  },
  {
    header: "Transaction ID",
    accessorKey: "transaction_id",
    cell: (data) => {
      return <Typography>{data?.row?.original?.transaction_id}</Typography>;
    },
  },
  {
    header: "Amount",
    accessorKey: "amount",
    cell: (data) => {
      return (
        <Typography align="left">{data?.row?.original?.amount}</Typography>
      );
    },
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (data) => {
      return (
        <Typography align="left">{data?.row?.original?.status}</Typography>
      );
    },
  },
  {
    header: "Actions",
    accessorKey: "actions",
    cell: () => {
      return <Box sx={{ display: "flex", justifyContent: "center" }}>View</Box>;
    },
  },
];

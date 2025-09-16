import { Box, Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

type UploadHistoryData = {
  upload_date: string;
  file_name: string;
  transactions: number;
};

export const UploadHistoryTableHeader: ColumnDef<UploadHistoryData>[] = [
  {
    header: "SN",
    accessorKey: "sn",
    cell: (data) => {
      return <Typography>{data?.row?.index + 1}</Typography>;
    },
  },
  {
    header: "Upload Date",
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
    header: "File Name",
    accessorKey: "file_name",
    cell: (data) => {
      return <Typography>{data?.row?.original?.file_name}</Typography>;
    },
  },
  {
    header: "Transactions",
    accessorKey: "transactions",
    cell: (data) => {
      return (
        <Typography align="left">
          {data?.row?.original?.transactions}
        </Typography>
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

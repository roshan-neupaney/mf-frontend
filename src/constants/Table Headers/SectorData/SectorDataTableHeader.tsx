/* eslint-disable react-hooks/rules-of-hooks */
import { Box, Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

type StockDataHeaders = {
  code: number;
  name: string;
  max_threshold: string;
  min_threshold: string;
};

export const SectorTable: ColumnDef<StockDataHeaders>[] = [
  {
    header: "S.No",
    accessorKey: "SN",
    cell: (data) => {
      return (
        <Box>
          <Typography>{data.row.index + 1}</Typography>
        </Box>
      );
    },
  },
  {
    header: "Sector Name",
    accessorKey: "name",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, textAlign: "start" }}
        >
          {data.row.original.name}
        </Typography>
      );
    },
  },
  {
    header: "Sector ID",
    accessorKey: "code",
    cell: (data) => {
      return (
        <Typography
          sx={{ 
            fontSize: "14px", 
            fontWeight: 400, 
            mr: 5, 
            textAlign: "center" 
          }}
        >
          {data.row.original.code}
        </Typography>
      );
    },
  },
];

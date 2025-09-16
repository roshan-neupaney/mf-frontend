import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";

type MutualFundSetup = {
  boid_no: string;
  full_name: string;
  allotted_unit: number;
  contact: string;
  amount: number;
};

export const SchemeFileUloadTableHeader: ColumnDef<MutualFundSetup>[] = [
  {
    header: "BOID NO",
    accessorKey: "boid_no",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data.row.original.boid_no}
        </Typography>
      );
    },
  },
  {
    header: "Name",
    accessorKey: "full_name",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data.row.original.full_name}
        </Typography>
      );
    },
  },
  {
    header: "Allotment Unit",
    accessorKey: "allotted_unit",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data.row.original.allotted_unit}
        </Typography>
      );
    },
  },
  {
    header: "Total Amount",
    accessorKey: "amount",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px" }}
        >
          {(data.row.original.amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      );
    },
  },
];

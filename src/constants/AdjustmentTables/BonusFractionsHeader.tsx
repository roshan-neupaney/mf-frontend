import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import { IndeterminateCheckbox } from "components/Table/PostingTable";

export interface BonusFractionsListTable {
  id: number;
  created_at: string;
  updated_at: string;
  deleted_at: any;
  entered_by: string;
  authorized_by: any;
  units: string;
  transaction_date: string;
  txn_type: string;
  transaction: any;
  rate: any;
  attached_file: any;
  stock: {
    id: number;
    symbol: string;
    stock_description: string;
  };
  bond: any;
  broker: any;
}

export const BonusFractionsListTableEntryHeader: ColumnDef<BonusFractionsListTable>[] =
  [
    {
      header: "Transaction Date",
      accessorKey: "transaction_date",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data.row.original.transaction_date.split("T")[0] || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Symbol",
      accessorKey: "symbol",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              width: "100px",
            }}
          >
            {data.row.original?.stock?.symbol || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Transaction Type",
      accessorKey: "txn_type",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data.row.original.txn_type.split("_").join(" ") || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Bonus Units",
      accessorKey: "bonus_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              display: "flex",
              justifyContent: "flex-end",
              width: "30px",
            }}
          >
            {Number(data.row.original.units).toLocaleString() || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Entry By",
      accessorKey: "entry_by",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data.row.original.entered_by || "-"}
          </Typography>
        );
      },
    },
  ];

export const PendingBonusAdjustmentTableHeader = [
  {
    accessorKey: "select",
    header: ({ table }) => (
      <IndeterminateCheckbox
        {...{
          checked: table.getIsAllRowsSelected(),
          indeterminate: table.getIsSomeRowsSelected(),
          onChange: table.getToggleAllRowsSelectedHandler(),
        }}
      />
    ),
    cell: ({ row }) => (
      <IndeterminateCheckbox
        {...{
          checked: row.getIsSelected(),
          disabled: !row.getCanSelect(),
          indeterminate: row.getIsSomeSelected(),
          onChange: row.getToggleSelectedHandler(),
        }}
      />
    ),
  },
  ...BonusFractionsListTableEntryHeader,
];

export const ApprovedBonusAdjustmentTableHeader = [
  ...BonusFractionsListTableEntryHeader,
  {
    header: "Approved By",
    accessorKey: "authorized_by",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
        >
          {data.row.original.authorized_by || "-"}
        </Typography>
      );
    },
  },
];

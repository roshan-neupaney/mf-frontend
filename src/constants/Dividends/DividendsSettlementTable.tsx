import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import { IndeterminateCheckbox } from "components/Table/PostingTable";

export interface DividendsSettlementTableHeaders {
  id: number;
  scheme_name: string;
  stock_name: string;
  eligible_share_units: string;
  bonus_percentage: string;
  cash_percentage: string;
  book_closure_date: string;
  transaction_date: string;
  dividend_timing: string;
  created_at: string;
  updated_at: string;
  tax_amount: number;
  total_percentage: number;
  stock_symbol: string;
  cash_amount: number;
  bonus_units: number;
  receivable_amount: number;
  authorized_by: string;
  entered_by: string;
}

export const DividentSettlementTableColumns: ColumnDef<DividendsSettlementTableHeaders>[] =
  [
    {
      id: "select",
      header: ({ table }) => (
        <IndeterminateCheckbox
          {...{
            checked: table.getIsAllRowsSelected(),
            indeterminate: table.getIsSomeRowsSelected(),
            onChange: table.getToggleAllRowsSelectedHandler(),
          }}
        />
      ),
      cell: ({ row, table }) => (
        <div className="px-1">
          <IndeterminateCheckbox
            {...{
              checked: row.getIsSelected(),
              disabled: !row.getCanSelect(),
              indeterminate: row.getIsSomeSelected(),
              onChange: () => {
                const currentRowSelected = row.getIsSelected();
                table.toggleAllRowsSelected(false);
                row.toggleSelected(!currentRowSelected);
              },
            }}
          />
        </div>
      ),
    },
    {
      accessorKey: "transaction_date",
      header: "Transaction Date",
      cell: (data) => (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.original.transaction_date.split("T")[0] ?? "-"}
        </Typography>
      ),
    },
    {
      header: "Stock Symbol",
      accessorKey: "stock_symbol",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {data.row.original.stock_symbol || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Eligible Units",
      accessorKey: "eligible_share_units",
      cell: (data) => {
        const formattedUnits = Number(
          data.row.original.eligible_share_units
        ).toLocaleString();
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {formattedUnits || "N/A"}
          </Typography>
        );
      },
    },
    {
      accessorKey: "total_percentage",
      header: "Total Bonus (%)",
      cell: ({ row }) => (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {row.original.total_percentage.toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 5,
          })}
        </Typography>
      ),
    },
    {
      accessorKey: "bonus_percentage",
      header: "Bonus (%)",
      cell: ({ row }) => (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {parseFloat(row.original.bonus_percentage).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 5,
          })}
        </Typography>
      ),
    },
    {
      accessorKey: "cash_percentage",
      header: "Cash (%)",
      cell: ({ row }) => (
        <Typography sx={{ fontSize: "15px", fontWeight: "400px" }}>
          {parseFloat(row.original.cash_percentage).toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 5,
          })}
        </Typography>
      ),
    },
    {
      accessorKey: "bonus_units",
      header: "Bonus Units",
      cell: ({ row }) => (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {row.original.bonus_units.toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 5,
          })}
        </Typography>
      ),
    },
    {
      accessorKey: "receivable_amount",
      header: "Cash Amount",
      cell: ({ row }) => (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: "400px",
            textAlign: "right",
            width: "75%",
          }}
        >
          {row.original.receivable_amount.toLocaleString(undefined, {
            minimumFractionDigits: 0,
            maximumFractionDigits: 5,
          })}
        </Typography>
      ),
    },
    {
      header: "Book Closure Date",
      accessorKey: "book_closure_date",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {data.row.original.book_closure_date || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Entered By",
      accessorKey: "entered_by",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textTransform: "capitalize",
            }}
          >
            {data.row.original?.entered_by || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Approved By",
      accessorKey: "authorized_by",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textTransform: "capitalize",
            }}
          >
            {data.row.original?.authorized_by || "-"}
          </Typography>
        );
      },
    },
  ];

import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import { IndeterminateCheckbox } from "components/Table/PostingTable";

export interface AutoBookingPendingResponse {
  id: number;
  annual_scheme_audit_fee: string;
  annual_cdsc_fee: string;
  annual_software_fee_cdsc: string;
  annual_listing_fee_nepse: string;
  auto_booking_date: string;
  annual_operating_fee_calculated: boolean;
  interest_collected: boolean;
  bond_debentures_amortized: boolean;
  call_assets_amount: string | null;
  call_liabilities_amount: string | null;
  call_income_amount: string | null;
  call_expenses_amount: string | null;
  call_equity_amount: string | null;
  fd_assets_amount: string | null;
  fd_liabilities_amount: string | null;
  fd_income_amount: string | null;
  fd_expenses_amount: string | null;
  fd_equity_amount: string | null;
  bdc_assets_amount: string | null;
  bdc_liabilities_amount: string | null;
  bdc_income_amount: string | null;
  bdc_expenses_amount: string | null;
  bdc_equity_amount: string | null;
  bda_assets_amount: string | null;
  bda_liabilities_amount: string | null;
  bda_income_amount: string | null;
  bda_expenses_amount: string | null;
  bda_equity_amount: string | null;
  maker: string;
  checker: string;
}

//Table headers for Pending Autobooking
export const AutoBookingPendingAnnualTable: ColumnDef<AutoBookingPendingResponse>[] =
  [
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
    {
      header: "Auto Book Date",
      accessorKey: "auto_booking_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data.row.original.auto_booking_date.split(" ")[0]}
          </Typography>
        );
      },
    },
    {
      header: "Scheme Audit Fee",
      accessorKey: "annual_scheme_audit_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.annual_scheme_audit_fee).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "CDSC Fee",
      accessorKey: "annual_cdsc_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.annual_cdsc_fee).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Software Charge-CDSC",
      accessorKey: "annual_software_fee_cdsc",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.annual_software_fee_cdsc}
          </Typography>
        );
      },
    },
    {
      header: "Listing Fee-NEPSE",
      accessorKey: "annual_listing_fee_nepse",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(
              data.row.original.annual_listing_fee_nepse
            ).toLocaleString() ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Entry By",
      accessorKey: "maker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.maker || "-"}
          </Typography>
        );
      },
    },
  ];

export const AutoBookingPendingInterestTable: ColumnDef<AutoBookingPendingResponse>[] =
  [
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
    {
      header: "Auto Book Date",
      accessorKey: "auto_booking_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data.row.original.auto_booking_date.split(" ")[0]}
          </Typography>
        );
      },
    },
    {
      header: "Call Interest",
      accessorKey: "call_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.call_income_amount}
          </Typography>
        );
      },
    },
    {
      header: "FD Interest",
      accessorKey: "fd_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.fd_income_amount}
          </Typography>
        );
      },
    },
    {
      header: "Bond & Debenture Coupon",
      accessorKey: "bdc_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.bdc_income_amount}
          </Typography>
        );
      },
    },
    {
      header: "Entry By",
      accessorKey: "maker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.maker || "-"}
          </Typography>
        );
      },
    },
  ];

export const AutoBookingPendingAmortizationTable: ColumnDef<AutoBookingPendingResponse>[] =
  [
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
    {
      header: "Auto Book Date",
      accessorKey: "auto_booking_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data.row.original.auto_booking_date.split(" ")[0]}
          </Typography>
        );
      },
    },
    {
      header: "Assets",
      accessorKey: "bda_assets_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_assets_amount).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Liabilities",
      accessorKey: "bda_liabilities_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_liabilities_amount).toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Income",
      accessorKey: "bda_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.bda_income_amount}
          </Typography>
        );
      },
    },

    {
      header: "Expense",
      accessorKey: "bda_expenses_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_expenses_amount).toLocaleString() ??
              "-"}
          </Typography>
        );
      },
    },
    {
      header: "Equity",
      accessorKey: "bda_equity_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_equity_amount).toLocaleString() ??
              "-"}
          </Typography>
        );
      },
    },

    {
      header: "Entry By",
      accessorKey: "maker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.maker || "-"}
          </Typography>
        );
      },
    },
  ];

//Table Headers for Approved Autobooking
export const AutoBookingListAnnualTable: ColumnDef<AutoBookingPendingResponse>[] =
  [
    {
      header: "Auto Book Date",
      accessorKey: "auto_booking_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data.row.original.auto_booking_date.split(" ")[0]}
          </Typography>
        );
      },
    },
    {
      header: "Scheme Audit Fee",
      accessorKey: "annual_scheme_audit_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.annual_scheme_audit_fee).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "CDSC Fee",
      accessorKey: "annual_cdsc_fee",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.annual_cdsc_fee).toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Software Charge-CDSC",
      accessorKey: "annual_software_fee_cdsc",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.annual_software_fee_cdsc}
          </Typography>
        );
      },
    },

    {
      header: "Listing Fee-NEPSE",
      accessorKey: "annual_listing_fee_nepse",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(
              data.row.original.annual_listing_fee_nepse
            ).toLocaleString() ?? "-"}
          </Typography>
        );
      },
    },

    {
      header: "Entry By",
      accessorKey: "maker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.maker || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Approved By",
      accessorKey: "checker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.checker || "-"}
          </Typography>
        );
      },
    },
  ];

export const AutoBookingListInterestTable: ColumnDef<AutoBookingPendingResponse>[] =
  [
    {
      header: "Auto Book Date",
      accessorKey: "auto_booking_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data.row.original.auto_booking_date.split(" ")[0]}
          </Typography>
        );
      },
    },
    {
      header: "Call Interest",
      accessorKey: "call_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.call_income_amount}
          </Typography>
        );
      },
    },
    {
      header: "FD Interest",
      accessorKey: "fd_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.fd_income_amount}
          </Typography>
        );
      },
    },
    {
      header: "Bond & Debenture Coupon",
      accessorKey: "bdc_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.bdc_income_amount}
          </Typography>
        );
      },
    },
    {
      header: "Entry By",
      accessorKey: "maker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.maker || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Approved By",
      accessorKey: "checker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.checker || "-"}
          </Typography>
        );
      },
    },
  ];

export const AutoBookingListAmortizationTable: ColumnDef<AutoBookingPendingResponse>[] =
  [
    {
      header: "Auto Book Date",
      accessorKey: "auto_booking_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "left",
              width: "max-content",
            }}
          >
            {data.row.original.auto_booking_date.split(" ")[0]}
          </Typography>
        );
      },
    },
    {
      header: "Assets",
      accessorKey: "bda_assets_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_assets_amount).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Liabilities",
      accessorKey: "bda_liabilities_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_liabilities_amount).toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Income",
      accessorKey: "bda_income_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {data.row.original.bda_income_amount}
          </Typography>
        );
      },
    },

    {
      header: "Expense",
      accessorKey: "bda_expenses_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_expenses_amount).toLocaleString() ??
              "-"}
          </Typography>
        );
      },
    },
    {
      header: "Equity",
      accessorKey: "bda_equity_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              textAlign: "right",
              width: { md: "70%", lg: "60%" },
            }}
          >
            {Number(data.row.original.bda_equity_amount).toLocaleString() ??
              "-"}
          </Typography>
        );
      },
    },

    {
      header: "Entry By",
      accessorKey: "maker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.maker || "-"}
          </Typography>
        );
      },
    },
    {
      header: "Approved By",
      accessorKey: "checker",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.checker || "-"}
          </Typography>
        );
      },
    },
  ];

import dayjs from "dayjs";
import { Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import { IndeterminateCheckbox } from "components/Table/PostingTable";
import { TimeStamp } from "utils/TimeFormatter";

export interface UnitSIPAllotmentTypes {
  id: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  status: number;
  entered_by: string | null;
  authorized_by: string | null;
  sip_total: string | null;
  up_total: string | null;
  red_total: string | null;
  sip_units: string | null;
  up_units: string | null;
  red_units: string | null;
  from_date: string;
  to_date: string;
}

export const UnitSIPAllotmentPendingTable: ColumnDef<UnitSIPAllotmentTypes>[] =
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
      header: "UP Total",
      accessorKey: "up_total",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.up_total ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "SIP Total",
      accessorKey: "sip_total",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.sip_total ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Redemption Total",
      accessorKey: "red_total",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.red_total ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "UP Units",
      accessorKey: "up_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.up_units ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "SIP Units",
      accessorKey: "sip_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.sip_units ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Redemption Units",
      accessorKey: "red_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.red_units ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Entry By",
      accessorKey: "entered_by",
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
            {data?.row?.original?.entered_by || "-"}
          </Typography>
        );
      },
    },
    {
      header: "From Date",
      accessorKey: "from_date",
      cell: (data) => {
        const timestamp = TimeStamp(data?.row?.original?.from_date);
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.from_date
              ? dayjs(data?.row?.original?.from_date).format("YYYY-MM-DD")
              : "-"}
            ({timestamp})
          </Typography>
        );
      },
    },
    {
      header: "To Date",
      accessorKey: "to_date",
      cell: (data) => {
        const timestamp = TimeStamp(data?.row?.original?.to_date);
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.to_date
              ? dayjs(data?.row?.original?.to_date).format("YYYY-MM-DD")
              : "-"}
            ({timestamp})
          </Typography>
        );
      },
    },
  ];

export const UnitSIPAllotmentApprovedTable: ColumnDef<UnitSIPAllotmentTypes>[] =
  [
    {
      header: "UP Total",
      accessorKey: "up_total",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.up_total ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "SIP Total",
      accessorKey: "sip_total",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.sip_total ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Redemption Total",
      accessorKey: "red_total",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.red_total ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "UP Units",
      accessorKey: "up_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.up_units ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "SIP Units",
      accessorKey: "sip_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.sip_units ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Redemption Units",
      accessorKey: "red_units",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.red_units ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Entry By",
      accessorKey: "entered_by",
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
            {data?.row?.original?.entered_by || "-"}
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
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data?.row?.original?.authorized_by || "-"}
          </Typography>
        );
      },
    },
    {
      header: "From Date",
      accessorKey: "from_date",
      cell: (data) => {
        const timestamp = TimeStamp(data?.row?.original?.from_date);
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.from_date
              ? dayjs(data?.row?.original?.from_date).format("YYYY-MM-DD")
              : "-"}
            ({timestamp})
          </Typography>
        );
      },
    },
    {
      header: "To Date",
      accessorKey: "to_date",
      cell: (data) => {
        const timestamp = TimeStamp(data?.row?.original?.to_date);
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            {data?.row?.original?.to_date
              ? dayjs(data?.row?.original?.to_date).format("YYYY-MM-DD")
              : "-"}
            ({timestamp})
          </Typography>
        );
      },
    },
  ];

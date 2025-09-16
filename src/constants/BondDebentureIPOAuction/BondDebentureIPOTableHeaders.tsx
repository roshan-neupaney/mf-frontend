/* eslint-disable react-hooks/rules-of-hooks */
import { useState } from "react";
import { colorTokens } from "../../theme";
import { Visibility } from "@mui/icons-material";
import { Box, Typography, useTheme } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import { IndeterminateCheckbox } from "components/Table/PostingTable";
import BDIPOAuctionAllotmentModal from "components/Modal/BDIPOAuctionAllotmentModal";
import { usePatchAllotBDIPO } from "services/BondAndDebenture/BondDebentureIPOServices";
import ViewModal from "components/Modal/ViewModal";
import { usePatchAllotBDAuction } from "services/BondAndDebenture/BondDebentureAuctionServices";

export interface BDIPOResponseTypes {
  id: number;
  application_form_number: number;
  bond: number;
  applied_units: number;
  per_share_value: string;
  share_application_type: string;
  apply_date: string;
  bank: number;
  deposit_account: number;
  cheque_number: string;
  status: string;
  remarks: any;
  alloted_units: number;
  alloted_date: any;
  can_be_sold: boolean;
  created_date: string;
  updated_date: string;
  created_by: {
    id: number;
    username: string;
    full_name: string;
  };
  updated_by: {
    id: number;
    username: string;
    full_name: string;
  };
  attached_file: any;
  deposit_amount: number;
  bank_name: string;
  bond_name: string;
  bank_account_number: string;
}

//Common table headers
export const BDIPOTableHeaders: ColumnDef<BDIPOResponseTypes>[] = [
  {
    accessorKey: "bond_name",
    header: "Name",
  },
  {
    accessorKey: "apply_date",
    header: "Applied Date",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            width: "max-content",
          }}
        >
          {data.row.original.apply_date.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },
  {
    accessorKey: "applied_units",
    header: "Applied Units",
  },
  {
    accessorKey: "per_share_value",
    header: "Value Per Unit",
  },
  {
    header: "Deposit Amount",
    accessorKey: "deposit_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: "90px",
          }}
        >
          {Number(data.row.original.deposit_amount ?? "N/A").toLocaleString(
            undefined,
            { minimumFractionDigits: 2, maximumFractionDigits: 2 }
          )}
        </Typography>
      );
    },
  },
];

//Pending BD IPO Table Headers
export const BDPendingIPOList: ColumnDef<BDIPOResponseTypes>[] = [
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
  ...BDIPOTableHeaders,
  {
    accessorKey: "status",
    header: "Status",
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
          {data.row.original.status || "N/A"}
        </Typography>
      );
    },
  },
  {
    accessorKey: "created_by",
    header: "Entered By",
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
          {data.row.original.created_by.username || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      const theme = useTheme();
      const [openModal, setOpenModal] = useState<boolean>(false);

      const handleView = () => {
        setOpenModal(true);
      };

      const modalData: Record<string, any> = {
        "Application Type":
          data.row.original.share_application_type === "ipo"
            ? "IPO"
            : data.row.original.share_application_type,
        "Bond Name": data.row.original.bond_name?.toString() || "N/A",
        "Applied Units": data.row.original.applied_units.toLocaleString(),
        "Price Per Unit": data.row.original.per_share_value,
        "Deposit Amount": data.row.original.deposit_amount.toLocaleString(),
        "Applied Date": data.row.original.apply_date?.split("T")[0] || "N/A",
        "Bank Name": data.row.original.bank_name?.toString() || "N/A",
        "Bank Account Number":
          data.row.original.bank_account_number?.toString() || "N/A",
        "Cheque / Payment ID":
          data.row.original.cheque_number?.toString() || "N/A",
        Status: data.row.original.status?.toString() || "N/A",
      };

      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
          }}
        >
          <Box>
            <ViewModal
              open={openModal}
              setOpen={setOpenModal}
              data={modalData}
            />

            <Box
              onClick={handleView}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 0.3,
                color: theme.palette.primary.main,
                "&:hover": {
                  textDecoration: "underline",
                  cursor: "pointer",
                },
              }}
            >
              <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                View Details
              </Typography>
            </Box>
          </Box>
        </Box>
      );
    },
  },
];

//Approved BD IPO table Headers
export const BDApprovedTableHeaders = [
  ...BDIPOTableHeaders,
  {
    accessorKey: "status",
    header: "Status",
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
          {data.row.original.status || "N/A"}
        </Typography>
      );
    },
  },
  {
    accessorKey: "created_by",
    header: "Entered By",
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
          {data.row.original.created_by.username || "-"}
        </Typography>
      );
    },
  },
  {
    accessorKey: "updated_by",
    header: "Approved By",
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
          {data.row.original.updated_by.username || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      const [openAllot, setOpenAllot] = useState<boolean>(false);
      const { mutate: BDIPOAllot, isPending: isIPOPending } =
        usePatchAllotBDIPO();
      const { mutate: BDAuctionAllot, isPending: isAuctionPending } =
        usePatchAllotBDAuction();

      const isPending =
        data.row.original.share_application_type === "ipo"
          ? isIPOPending
          : isAuctionPending;

      const BDUnitsAllotment =
        data.row.original.share_application_type === "ipo"
          ? BDIPOAllot
          : BDAuctionAllot;

      const handleAllot = () => {
        setOpenAllot(true);
      };

      const status = data.row.original.status;

      const modalData: Record<string, any> = {
        Name: data.row.original.bond_name?.toString() || "N/A",
        "Applied Units": data.row.original.applied_units.toLocaleString(),
        "Application Type":
          data.row.original.share_application_type === "ipo"
            ? "IPO"
            : data.row.original.share_application_type,
        "Price Per Unit": data.row.original.per_share_value,
        "Deposit Amount": data.row.original.deposit_amount.toLocaleString(),
        "Alloted Units":
          data.row.original.status === "pending"
            ? "Allotment Pending"
            : data.row.original.alloted_units.toLocaleString(),
        "Applied Date": data.row.original.apply_date?.split("T")[0] || "N/A",
        "Alloted Date": data.row.original.alloted_date?.toString() || "N/A",
        "Bank Name": data.row.original.bank_name?.toString() || "N/A",
        "Bank Account":
          data.row.original.bank_account_number?.toString() || "N/A",
        "Cheque  Number": data.row.original.cheque_number?.toString() || "N/A",
        Remarks: data.row.original.remarks?.remarks || "N/A",
      };

      return (
        <Box>
          {status === "pending" ? (
            <Box>
              <BDIPOAuctionAllotmentModal
                open={openAllot}
                data={modalData}
                setOpen={setOpenAllot}
                ipoId={data.row.original.id}
                allotUnits={BDUnitsAllotment}
                isAllotmentPending={isPending}
              />

              <Box
                onClick={handleAllot}
                sx={{
                  display: "flex",
                  color: colorTokens.mainColor[600],
                  "&:hover": {
                    textDecoration: "underline",
                    cursor: "pointer",
                  },
                }}
              >
                <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                  Allot Units
                </Typography>
              </Box>
            </Box>
          ) : (
            <Box
              //   onClick={handleView}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 0.3,
                color: colorTokens.mainColor[1100],
                "&:hover": {
                  textDecoration: "underline",
                  cursor: "pointer",
                },
              }}
            >
              <Visibility sx={{ fontSize: "14px", fontWeight: 600 }} />

              <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                View Details
              </Typography>
            </Box>
          )}
        </Box>
      );
    },
  },
];

//Pending BD IPO Allotment table headers
export const BDAllotmentPendingTableHeaders = [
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
  ...BDIPOTableHeaders,
  {
    header: "Alloted Units",
    accessorKey: "alloted_units",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: "90px",
          }}
        >
          {parseFloat(data.row.original.alloted_units).toLocaleString(
            undefined,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          )}
        </Typography>
      );
    },
  },
  {
    header: "Alloted Date",
    accessorKey: "alloted_date",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            width: "max-content",
          }}
        >
          {data.row.original.alloted_date.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            width: "max-content",
            textTransform: "capitalize",
          }}
        >
          {data.row.original.status}
        </Typography>
      );
    },
  },
  {
    accessorKey: "created_by",
    header: "Entered By",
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
          {data.row.original.updated_by.username || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      const theme = useTheme();
      const [openModal, setOpenModal] = useState<boolean>(false);

      const handleView = () => {
        setOpenModal(true);
      };

      const modalData: Record<string, any> = {
        "Applied Date": data.row.original.apply_date?.split("T")[0] || "N/A",
        "Application Type":
          data.row.original.share_application_type === "ipo"
            ? "IPO"
            : data.row.original.share_application_type,
        Name: data.row.original.bond_name?.toString() || "N/A",
        "Applied Units": data.row.original.applied_units.toLocaleString(),
        "Price Per Unit": data.row.original.per_share_value,
        "Deposit Amount": data.row.original.deposit_amount.toLocaleString(),
        "Alloted Units": data.row.original.alloted_units,
        "Alloted Date": data.row.original.alloted_date.split("T")[0],
        "Bank Name": data.row.original.bank_name?.toString() || "N/A",
        "Bank Account Number":
          data.row.original.bank_account_number?.toString() || "N/A",
        "Cheque / Payment ID":
          data.row.original.cheque_number?.toString() || "N/A",
        Status: data.row.original.status?.toString() || "N/A",
      };

      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
          }}
        >
          <Box>
            <ViewModal
              open={openModal}
              setOpen={setOpenModal}
              data={modalData}
            />

            <Box
              onClick={handleView}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 0.3,
                color: theme.palette.primary.main,
                "&:hover": {
                  textDecoration: "underline",
                  cursor: "pointer",
                },
              }}
            >
              <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                View Details
              </Typography>
            </Box>
          </Box>
        </Box>
      );
    },
  },
];

//Approved BD IPO Alloted Table Headers
export const BDAllotedTableHeaders = [
  ...BDIPOTableHeaders,
  {
    header: "Alloted Units",
    accessorKey: "alloted_units",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: "90px",
          }}
        >
          {parseFloat(data.row.original.alloted_units).toLocaleString(
            undefined,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          )}
        </Typography>
      );
    },
  },
  {
    header: "Alloted Date",
    accessorKey: "alloted_date",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "left",
            width: "max-content",
          }}
        >
          {data.row.original.alloted_date.split("T")[0] || "N/A"}
        </Typography>
      );
    },
  },

  {
    accessorKey: "created_by",
    header: "Entered By",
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
          {data.row.original.updated_by.username || "-"}
        </Typography>
      );
    },
  },
  {
    accessorKey: "updated_by",
    header: "Approved By",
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
          {data.row.original.updated_by.username || "-"}
        </Typography>
      );
    },
  },
  {
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      const theme = useTheme();
      const [openModal, setOpenModal] = useState<boolean>(false);

      const handleView = () => {
        setOpenModal(true);
      };

      const modalData: Record<string, any> = {
        "Applied Date": data.row.original.apply_date?.split("T")[0] || "N/A",
        "Application Type":
          data.row.original.share_application_type === "ipo"
            ? "IPO"
            : data.row.original.share_application_type,
        "Bond Name": data.row.original.bond_name?.toString() || "N/A",
        "Applied Units": data.row.original.applied_units.toLocaleString(),
        "Price Per Unit": data.row.original.per_share_value,
        "Deposit Amount": data.row.original.deposit_amount.toLocaleString(),
        "Alloted Units": data.row.original.alloted_units,
        "Alloted Date": data.row.original.alloted_date.split("T")[0],
        "Bank Name": data.row.original.bank_name?.toString() || "N/A",
        "Bank Account Number":
          data.row.original.bank_account_number?.toString() || "N/A",
        "Cheque / Payment ID":
          data.row.original.cheque_number?.toString() || "N/A",
        Status: data.row.original.status?.toString() || "N/A",
      };

      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
          }}
        >
          <Box>
            <ViewModal
              open={openModal}
              setOpen={setOpenModal}
              data={modalData}
            />

            <Box
              onClick={handleView}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 0.3,
                color: theme.palette.primary.main,
                "&:hover": {
                  textDecoration: "underline",
                  cursor: "pointer",
                },
              }}
            >
              <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                View Details
              </Typography>
            </Box>
          </Box>
        </Box>
      );
    },
  },
];

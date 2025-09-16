import { Box, Typography, useTheme } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import { AuctiontTableHeaders } from "./AuctionTable";
import ViewModal from "components/Modal/ViewModal";
import { useState } from "react";

export const AuctionAllotedTableHeader: ColumnDef<AuctiontTableHeaders>[] = [
  {
    header: "Form Number",
    accessorKey: "application_form_number",
    cell: ({ row }) => (
      <Typography sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}>
        {row.original.application_form_number}
      </Typography>
    ),
  },
  {
    header: "Stock Name",
    accessorKey: "stock_name",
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
          {data.row.original.stock_name}
        </Typography>
      );
    },
  },
  {
    header: "Applied Date",
    accessorKey: "apply_date",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
        >
          {data.row.original.apply_date?.split("T")[0] ?? "-"}
        </Typography>
      );
    },
  },
  {
    header: "Applied Units",
    accessorKey: "applied_units",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: "75px",
          }}
        >
          {Number(data.row.original.applied_units).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      );
    },
  },
  {
    header: "Per Share Value",
    accessorKey: "per_share_value",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            textAlign: "right",
            width: "80px",
          }}
        >
          {Number(data.row.original.per_share_value).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      );
    },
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
          {Number(data.row.original.deposit_amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      );
    },
  },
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
            width: "75px",
          }}
        >
          {Number(data.row.original.alloted_units).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      );
    },
  },
  {
    header: "Alloted Date",
    accessorKey: "alloted_date",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.original.alloted_date?.split("T")[0] ?? "-"}
        </Typography>
      );
    },
  },
  {
    header: "Entered By",
    accessorKey: "created_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            textAlign: "left",
            textTransform: "capitalize",
          }}
        >
          {data.row.original.created_by.username || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Approved By",
    accessorKey: "updated_by",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            textAlign: "left",
            textTransform: "capitalize",
          }}
        >
          {data.row.original.updated_by.username || "N/A"}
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
                "Application Form Number": data.row.original.application_form_number?.toString() || "N/A",
                "Stock Name": data.row.original.stock_name?.toString() || "N/A",
                "Applied Date": data.row.original.apply_date?.split("T")[0] || "N/A",
                "Applied Units": data.row.original.applied_units.toLocaleString(),
                "Price Per Unit": data.row.original.per_share_value,
                "Deposit Amount": data.row.original.deposit_amount.toLocaleString(undefined,{
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }),
                "Alloted Units": data.row.original.alloted_units.toLocaleString(),
                "Alloted Date": data.row.original.alloted_date?.split("T")[0] || "N/A",
                "Bank Name": data.row.original.bank_name?.toString() || "N/A",
                "Bank Account Number": data.row.original.bank_account_number?.toString() || "N/A",
                "Cheque / Payment ID": data.row.original.cheque_number?.toString() || "N/A",
                "Transfer Charge": data.row.original.transfer_charge?.toLocaleString() || "N/A",
                // "Posting Remark": data.row.original.posting_remarks?.toString() || "N/A"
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
                          View
                        </Typography>
                      </Box>
                    </Box>
                </Box>
              );
            },
          },
];

import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import DeleteIcon from "@mui/icons-material/Delete";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import { useDeleteCGTChargeList } from "services/CGTCharge/CGTChargeServices";

type CGTChargeTableHeaders = {
  id: number;
  name: string;
  min_range: string;
  max_range: string;
  cgt_rate: string;
};

export const CGTChargeTableColumns: ColumnDef<CGTChargeTableHeaders>[] = [
  {
    header: "ID",
    accessorKey: "id",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {data.row.original.id}
        </Typography>
      );
    },
  },
  {
    header: "Name",
    accessorKey: "name",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {data.row.original.name || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Minimum Range",
    accessorKey: "min_range",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {data.row.original.min_range || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Maximum Range",
    accessorKey: "max_range",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {data.row.original.max_range || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "CGT Rate",
    accessorKey: "cgt_rate",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
          {data.row.original.cgt_rate || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      return (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <ActionCell data={data} />
        </Box>
      );
    },
  },
];

// eslint-disable-next-line react-refresh/only-export-components
const ActionCell = ({ data }) => {
  const [successBarOpen, setSuccessBarOpen] = useState(false);
  const [errorBarOpen, setErrorBarOpen] = useState(false);

  const { mutate: deleteMarketCap } = useDeleteCGTChargeList(
    data.row.original.id
  );

  const handleDelete = () => {
    const deleteId = data.row.original.id;
    deleteMarketCap(deleteId, {
      onSuccess: () => {
        setSuccessBarOpen(true);
      },
      onError: () => {
        setErrorBarOpen(true);
      },
    });
  };

  return (
    <>
      <SuccessBar
        snackbarOpen={successBarOpen}
        setSnackbarOpen={setSuccessBarOpen}
        message="Deleted Successfully"
      />
      <ErrorBar
        snackbarOpen={errorBarOpen}
        setSnackbarOpen={setErrorBarOpen}
        message="Failed to delete"
      />

      <Box
        onClick={handleDelete}
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 0.6,
          "&:hover": {
            textDecoration: "underline",
            cursor: "pointer",
          },
        }}
      >
        <DeleteIcon color="error" sx={{ fontSize: "14px", fontWeight: 600 }} />
        <Typography sx={{ fontSize: "1rem", fontWeight: 600 }}>
          Delete
        </Typography>
      </Box>
    </>
  );
};

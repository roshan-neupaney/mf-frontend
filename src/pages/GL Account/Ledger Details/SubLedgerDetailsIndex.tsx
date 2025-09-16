import React, { useEffect, useState } from "react";
import { Empty } from "antd";
import { Link } from "react-router-dom";
import { Edit, Visibility } from "@mui/icons-material";
import { PaginationState } from "@tanstack/react-table";

import {
  Autocomplete,
  Box,
  Button,
  FormControl,
  Modal,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";

import ViewModal from "components/Modal/ViewModal";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import EditSubLedgerModal from "pages/GL Account/Ledger Details/EditSubLedgerModule";
import {
  useGetSubLedgerHeadList,
  useDeleteSubLedger,
} from "services/SubLedgerHeadServices";
import { useGetSubLedgerList } from "services/Reporting/SubLedgerDetails/SubLedgerDetailsServices";
import ExportButton from "components/Button/ExportButton";

const LedgerDetailsIndex = () => {
  const theme = useTheme();

  const [tableData, setTableData] = useState([]);
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [subLedgerList, setSubLedgerList] = useState([]);
  const [selectedSubLedger, setSelectedSubLedger] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: ledgerHeadListData,
    isSuccess: ledgerHeadListSuccess,
    // refetch,
  } = useGetSubLedgerHeadList(
    pagination.pageIndex + 1,
    pageSize,
    selectedSubLedger
  );

  const { data: subLedgerListData } = useGetSubLedgerList();

  const totalPageCount = Math.ceil(
    ledgerHeadListData?.responseData.count / pageSize
  );

  useEffect(() => {
    const subLedgerList = subLedgerListData?.responseData?.map((item) => ({
      sub_ledger_head: item.sub_ledger_head,
      sub_ledger_code: item.sub_ledger_code,
    }));
    setSubLedgerList(subLedgerList);
  }, [subLedgerListData]);

  // const ChangeLedgerHead = (event, newValue) => {
  //   setSelectedSubLedger(newValue?.sub_ledger_code || "");
  //   setPagination({ pageIndex: 0, pageSize: 10 });
  // };

  useEffect(() => {
    if (ledgerHeadListSuccess) {
      const tempData = ledgerHeadListData?.responseData?.results?.map(
        (item) => ({
          id: item.id,
          account_label: item.account_type_label,
          sub_ledger_description: item.sub_ledger_description,
          ledger_head: item.ledger_head_label,
          sub_ledger_head: item.sub_ledger_head,
          sub_ledger_code: item.sub_ledger_code,
          account_head_label: item.account_head_label,
          account_head_code: item.account_head_code,
          sub_ledger_opening_date: item.sub_ledger_opening_date,
          created: item.created_at,
          updated_at: item.updated_at,
          ledger_head_code: item.ledger_head_code,
          current_balance: item.current_balance,
        })
      );
      setTableData(tempData);
    }
  }, [ledgerHeadListData, ledgerHeadListSuccess]);

  useEffect(() => {
    if (ledgerHeadListData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (ledgerHeadListData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [ledgerHeadListData]);

  const handleReset = () => {
    // refetch();
    setSelectedSubLedger("");
    setPagination({ pageIndex: 0, pageSize: 10 });

  };

  const ledgerListHeaders = [
    {
      header: "SN",
      accessorKey: "sn",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "center" }}
          >
            {data.row.index + 1}
          </Typography>
        );
      },
    },
    {
      header: "Account Type",
      accessorKey: "account_label",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.account_label}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Account Head Label",
      accessorKey: "account_head_label",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.account_head_label}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Ledger Head",
      accessorKey: "ledger_head",
      cell: (data) => {
        return (
          <Box sx={{ display: "flex", alignItems: "flex-start" }}>
            <Link
              to={`/ledger/${data.row.original.ledger_head_code}/transaction`}
              style={{
                fontSize: 14,
                fontWeight: 400,
                color: "#2f84d3",
                textDecoration: "none",
              }}
            >
              {data.row.original.ledger_head}
            </Link>
          </Box>
        );
      },
    },

    {
      header: "Sub Ledger code",
      accessorKey: "sub_ledger_code",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.sub_ledger_code}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Sub Ledger Head",
      accessorKey: "sub_ledger_head",
      cell: (data) => {
        return (
          <Box sx={{ display: "flex", alignItems: "flex-start", p: "10px" }}>
            <Link
              to={`/sub-ledger/${data.row.original.sub_ledger_code}/transaction`}
              style={{
                fontSize: 14,
                fontWeight: 400,
                color: "#2f84d3",
                textDecoration: "none",
              }}
            >
              {data.row.original.sub_ledger_head}
            </Link>
          </Box>
        );
      },
    },
    {
      header: "Current Balance",
      accessorKey: "current_balance",
      cell: (data) => {
        return (
          <Typography
            style={{}}
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "right",
              width: "90px",  
              mr: 5,
              // mr: {
                // md: 6,
                // lg: 6,
              // },
            }}
          >
            {" "}
            {data.row.original.current_balance
              .toFixed(2)
              .replace(/\d(?=(\d{3})+\.)/g, "$&,")}{" "}
          </Typography>
        );
      },
    },

    {
      header: "Action",
      accessorKey: "action",
      cell: (data) => {
        return (
          <>
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
              }}
            >
              <ActionCell data={data} />
            </Box>
          </>
        );
      },
    },
  ];

  const ActionCell = ({ data }) => {
    const [editOpen, setEditOpen] = useState(false);
    const [successBarOpen, setSuccessBarOpen] = useState(false);
    const [errorBarOpen, setErrorBarOpen] = useState(false);

    const [open, setOpen] = useState(false);

    const [confirmDelete, setConfirmDelete] = useState(false);

    const { mutate: deleteMutualSetup } = useDeleteSubLedger(
      data.row.original.id
    );

    const handleConfirmClose = () => {
      setConfirmDelete(false);
    };

    const handleConfirmDelete = () => {
      const deleteId = data.row.original.sn;
      deleteMutualSetup(deleteId, {
        onSuccess: () => {
          setConfirmDelete(false);
          setSuccessBarOpen(true);
        },
        onError: () => {
          setErrorBarOpen(true);
        },
      });
    };
    const handleEdit = () => {
      setEditOpen(true);
    };

    const handleSave = () => {};

    const handleView = () => {
      setOpen(true);
    };

    const modalData: Record<string, string> = {
      "Account Type": data.row.original.account_label,
      "Account Head Code": data.row.original.account_head_code,

      "Account Head": data.row.original.account_head_label,
      "Ledger Head Code": data.row.original.ledger_head_code,

      "Ledger Head ": data.row.original.ledger_head,
      "Sub-Ledger Code": data.row.original.sub_ledger_code,

      "Sub-Ledger Head": data.row.original.sub_ledger_head,
      "Sub-Ledger Description": data.row.original.sub_ledger_description,

      "Created Date": data.row.original.created.split("T")[0],
      "Sub-Ledger Opening Date":
        data.row.original.sub_ledger_opening_date.split("T")[0],

      "Updated Date": data.row.original.updated_at.split("T")[0],
      // "Current Balance": data.row.original.current_balance === null ? "0.00" : data.row.original.current_balance,
      "Current Balance": data.row.original.current_balance
        ? Number(data.row.original.current_balance)
            .toFixed(2)
            .replace(/\d(?=(\d{3})+\.)/g, "$&,")
        : "-",
    };

    return (
      <>
        <SuccessBar
          snackbarOpen={successBarOpen}
          setSnackbarOpen={setSuccessBarOpen}
          message="Deleted Successfully!"
        />
        <ErrorBar
          snackbarOpen={errorBarOpen}
          setSnackbarOpen={setErrorBarOpen}
          message="Failed to Delete!"
        />
        <ViewModal open={open} setOpen={setOpen} data={modalData} />
        <Box>
          <EditSubLedgerModal
            open={editOpen}
            setOpen={setEditOpen}
            data={data.row.original}
            onSave={handleSave}
          />
          <Box sx={{ display: "flex", flexDirection: "row", gap: 1, ml: 2 }}>
            <Box
              onClick={handleView}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 0.2,
                color: theme.palette.primary[1100],
                "&:hover": {
                  textDecoration: "underline",
                  cursor: "pointer",
                },
              }}
            >
              <Visibility sx={{ fontSize: "14px", fontWeight: "bold" }} />
              <Typography sx={{ fontSize: "14px", fontWeight: "bold" }}>
                View
              </Typography>
            </Box>

            <Box
              onClick={handleEdit}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 0.1,
                "&:hover": {
                  cursor: "pointer",
                },
              }}
            >
              <Edit
                sx={{
                  fontSize: "14px",
                  color: theme.palette.grey[600],
                  "&:hover": {
                    color: theme.palette.grey[900],
                  },
                }}
              />
              <Typography
                fontSize="14px"
                fontWeight={600}
                sx={{ userSelect: "none" }}
              >
                Edit
              </Typography>
            </Box>

            <Modal open={confirmDelete} onClose={handleConfirmClose}>
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "30%",
                  bgcolor: "background.paper",
                  borderRadius: "8px",
                  p: 4,
                  textAlign: "center",
                }}
              >
                <Typography variant="h6" component="h2">
                  Confirmation
                </Typography>
                <Typography sx={{ mt: 2 }}>
                  Are you sure you want to Delete
                  <Typography sx={{ fontWeight: 500 }}>
                    {data.row.original.sub_ledger_head} ?
                  </Typography>
                </Typography>
                <Box
                  sx={{
                    mt: 3,
                    display: "flex",
                    justifyContent: "space-around",
                  }}
                >
                  <Button
                    sx={{
                      backgroundColor: theme.palette.secondary.main,
                      "&:hover": {
                        bgcolor: theme.palette.primary.main,
                      },
                    }}
                    variant="contained"
                    onClick={() => handleConfirmDelete()}
                  >
                    Confirm
                  </Button>
                  <Button
                    sx={{
                      color: theme.palette.secondary.main,
                      "&:hover": {
                        bgcolor: theme.palette.primary.mediumColor,
                      },
                    }}
                    variant="outlined"
                    onClick={handleConfirmClose}
                  >
                    Cancel
                  </Button>
                </Box>
              </Box>
            </Modal>
          </Box>
        </Box>
      </>
    );
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ my: 3 }}>
        <HeaderDesc title="Sub-Ledger Entries" />
        
        <Box sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
        }}>
        <FormControl
          sx={{
            width: "350px",
            mt: 2.5,
          }}
        >
          <Autocomplete
            options={subLedgerList ?? []}
            getOptionLabel={(option) => option.sub_ledger_head}
            onChange={(event, newValue) => {
              setSelectedSubLedger(newValue?.sub_ledger_code || "");
              setPagination({ pageIndex: 0, pageSize: 10 });
            }}
            
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Sub-Ledger Head"
                variant="outlined"
                size="small"
              />
            )}
          />
        </FormControl>

            <ExportButton
              baseURL={`accounting/api/v1/accounting/sub_ledger_heads/?page=${pagination.pageIndex + 1}&per_page=${pageSize}&sub_ledger_code=${selectedSubLedger}`}
              filename="Sub-Ledger Entries.csv"
            />
            </Box>
      </Box>

      {ledgerHeadListData?.responseData?.results?.length > 0 ? (
        <Box>
          <ReceiptTable
            columns={ledgerListHeaders}
            data={tableData}
            pagination={pagination}
            setPagination={setPagination}
            next={next}
            prev={prev}
            pageCount={totalPageCount}
            setPageSize={setPageSize}
          />
        </Box>
      ) : (
        <Box sx={{ width: "100%" }}>
          <ReceiptTable columns={ledgerListHeaders} data={[]} />
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              mt: 5,
            }}
          >
            <Empty imageStyle={{}} description="No Data Available" />
            <Typography
              onClick={handleReset}
              sx={{
                color: theme.palette.primary.main,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reset Filters
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default LedgerDetailsIndex;

import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { ColumnDef } from "@tanstack/react-table";
import { yupResolver } from "@hookform/resolvers/yup";

import { Empty } from "antd";
import { Edit } from "@mui/icons-material";
import DeleteIcon from "@mui/icons-material/Delete";
import { Box, Button, Modal, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import EditBondModal from "./EditBondList";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import ReceiptTable from "components/Table/TanstackTable";

import {
  useDeletebondDetails,
  useGetBondDataList,
} from "services/BondAndDebenture/BondAndDebenture";
import ExportButton from "components/Button/ExportButton";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";

type BondList = {
  id: number;
  symbol: number;
  stock_name: string;
  face_value: string;
  price_per_share: string;
  stock_description: string;
  stock_paid_up_capital: string;
  current_units: number;
  effective_rate: number;
  total_investment: number;
  is_stock_listed: boolean;
  txn_scheme_limit: string;
  is_enabled: boolean;
  txn_paid_up_limit: string;
  security: string;
  bond_name: string;
  bond_status: string;
  invested_amount: number;
  issue_size: number;
  issue_units: number;
  issue_size_percentage: number;
};

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    search: yup.string(),
  })
  .required();
export default function StockList() {
  const { setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const theme = useTheme();
  const [search, setSearch] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  const { data: bondListData } = useGetBondDataList(
    pagination.pageIndex + 1,
    pageSize,
    search
  );

  const totalPageCount = Math.ceil(
    bondListData?.responseData?.count / pageSize
  );

  useEffect(() => {
    if (bondListData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (bondListData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [bondListData]);

  useEffect(() => {
    const responseData = bondListData?.responseData?.results ?? [];
    setDisplayData(responseData ?? []);
  }, [bondListData]);

  const handleReset = () => {
    setSearch("");
    setDisplayData(bondListData);
  };

  const debouncedSetSearch = useCallback(
    debounce((value) => {
      setSearch(value);
      setValue("search", value);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [setValue]
  );

  const BondListHeader: ColumnDef<BondList>[] = [
    {
      header: "SN",
      accessorKey: "sn",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data?.row?.index + 1}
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
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data?.row?.original?.symbol}
          </Typography>
        );
      },
    },
    {
      header: "Bond Name",
      accessorKey: "bond_name",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data?.row?.original?.bond_name}
          </Typography>
        );
      },
    },
    {
      header: "Security Type",
      accessorKey: "security",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            {data?.row?.original?.security === "bond"
              ? "Government Bonds"
              : "Corporate Debentures"}
          </Typography>
        );
      },
    },
    {
      header: "Face Value",
      accessorKey: "face_value",
      cell: (data) => {
        return (
          <Typography
            align="right"
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
              width: { sm: "80%", md: "60%", lg: "60%" },
            }}
          >
            {Number(data?.row?.original?.face_value).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Issue Size",
      accessorKey: "issue_units",
      cell: (data) => {
        return (
          <Typography
            align="left"
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              minWidth: "100px",
              // width: { sm: "90%", md: "100%", lg: "70%" },
            }}
          >
            {Number(data.row.original?.issue_units).toLocaleString() ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Bond Status",
      accessorKey: "bond_status",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
            }}
          >
            {data?.row?.original?.bond_status === "listed"
              ? "Listed"
              : "Unlisted"}
          </Typography>
        );
      },
    },
    {
      header: "Issue Size (%)",
      accessorKey: "issue_size_percentage",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
            }}
          >
            {Number(data?.row?.original?.issue_size_percentage).toLocaleString(
              undefined,
              { minimumFractionDigits: 0, maximumFractionDigits: 4 }
            ) ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "MF Scheme Size (%)",
      accessorKey: "txn_scheme_limit",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
            }}
          >
            {Number(data?.row?.original?.txn_scheme_limit).toLocaleString(
              undefined,
              { minimumFractionDigits: 0, maximumFractionDigits: 4 }
            ) ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Status",
      accessorKey: "is_enabled",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: "400px",
            }}
          >
            {data?.row?.original?.is_enabled ? "Enabled" : "Disabled"}
          </Typography>
        );
      },
    },

    {
      header: "Actions",
      accessorKey: "actions",
      cell: (data) => {
        const [editOpen, setEditOpen] = useState<boolean>(false);

        const handleEdit = () => {
          setEditOpen(true);
        };

        const handleSave = () => {};

        return (
          <>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <EditBondModal
                open={editOpen}
                setOpen={setEditOpen}
                data={data.row.original}
                onSave={handleSave}
              />

              <Box sx={{ display: "flex", flexDirection: "row" }}>
                <Box
                  onClick={handleEdit}
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 0.2,
                    // color: colorTokens.mainColor[1100],
                    "&:hover": {
                      cursor: "pointer",
                    },
                  }}
                >
                  <Edit
                    sx={{
                      fontSize: "16px",
                      color: theme.palette.primary.main,
                    }}
                  />
                  <Typography
                    fontSize="14px"
                    fontWeight={600}
                    color={theme.palette.primary.main}
                    sx={{ userSelect: "none" }}
                  >
                    Edit
                  </Typography>
                </Box>
                <ActionCell data={data} />
              </Box>
            </Box>
          </>
        );
      },
    },
  ];

  const ActionCell = ({ data }) => {
    const theme = useTheme();
    const [successBarOpen, setSuccessBarOpen] = useState(false);
    const [errorBarOpen, setErrorBarOpen] = useState(false);
    const [successMsgs, setSuccessMsgs] = useState("");

    const [confirmOpen, setConfirmOpen] = useState(false);

    const { mutate: deleteStockSetup, isPending } = useDeletebondDetails(
      data?.row?.original?.id
    );

    // const handleDelete = () => {
    //   const deleteId = data.row.original.id;
    //   deleteMarketCap(deleteId, {
    //     onSuccess: () => {
    //       setSuccessBarOpen(true);
    //     },
    //     onError: (error) => {
    //       setErrorBarOpen(true);
    //       console.error("Failed to delete:", error);
    //     },
    //   });
    // };

    const handleDelete = () => {
      setConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
      const stock_setup = data?.row?.original?.stock_setup;
      deleteStockSetup(stock_setup, {
        onSuccess: () => {
          setConfirmOpen(false);
          setSuccessBarOpen(true);
          setSuccessMsgs(
            `${data?.row?.original.stock_setup} Deleted successfully`
          );
        },
        onError: () => {
          setErrorBarOpen(true);
        },
      });
    };

    const handleConfirmClose = () => {
      setConfirmOpen(false);
    };

    return (
      <>
        <Box sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}>
          <SuccessBar
            snackbarOpen={successBarOpen}
            setSnackbarOpen={setSuccessBarOpen}
            message={successMsgs}
          />
          <ErrorBar
            snackbarOpen={errorBarOpen}
            setSnackbarOpen={setErrorBarOpen}
            message="Failed to delete"
          />

          <Modal open={confirmOpen} onClose={handleConfirmClose}>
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
                  {data.row.original.symbol}?
                </Typography>
              </Typography>
              <Box
                sx={{ mt: 3, display: "flex", justifyContent: "space-around" }}
              >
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
                <Button
                  sx={{
                    backgroundColor: theme.palette.secondary.main,
                    "&:hover": {
                      bgcolor: theme.palette.primary.main,
                    },
                  }}
                  variant="contained"
                  onClick={() => handleConfirmDelete()}
                  disabled={isPending}
                >
                  Confirm
                </Button>
              </Box>
            </Box>
          </Modal>

          <Box
            onClick={handleDelete}
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 0.2,
              "&:hover": {
                // textDecoration: "underline",
                cursor: "pointer",
              },
            }}
          >
            <DeleteIcon color="error" sx={{ fontSize: "14px" }} />
            <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>
              Delete
            </Typography>
          </Box>
        </Box>
      </>
    );
  };

  return (
    <Box sx={{ mt: 3 }}>
      <HeaderDesc title="Bond List" />
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          my: 2,
        }}
      >
        <SearchText
          title="Search"
          // {...register("id")}
          onChange={(e) => debouncedSetSearch(e.target.value)}
          // onClick={handleSubmit(handleLoad)}
        />

        <Box>
          <ExportButton
            baseURL={`/accounting/api/v1/bonds/bond-list/?page=${
              pagination.pageIndex + 1
            }&per_page=${pageSize}&search=${search}`}
            filename="BondList.csv"
          />
        </Box>
      </Box>
      <Box>
        {displayData?.length > 0 ? (
          <Box
            sx={{ }}
          >
            <ReceiptTable
              columns={BondListHeader}
              data={displayData}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
            />
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              mt: 5,
            }}
          >
            <Empty
              imageStyle={{ height: 150, width: 150 }}
              description="No Data Available"
            />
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
        )}
      </Box>
    </Box>
  );
}

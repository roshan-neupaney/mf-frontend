import { useCallback, useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Edit } from "@mui/icons-material";
import DeleteIcon from "@mui/icons-material/Delete";
import { Box, Button, Modal, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import EditStockModal from "../EditStockList";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import SuccessBar from "components/Snackbar/SuccessBar";
import ReceiptTable from "components/Table/TanstackTable";

import { useDeleteStockDetails } from "services/Stock Mapping/StockMappingService";
import { useGetStockMappingListDate } from "services/Stock Mapping/StockMappingService";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ExportButton from "components/Button/ExportButton";

type StockMappingEntry = {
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
  txn_paid_up_limit: string;
  security_type: string;
};

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    search: yup.string(),
  })
  .required();

export default function StockList() {
  const theme = useTheme();
  const { handleSubmit, register, setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const [search, setSearch] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: stockMappingListDataByDate,
  } = useGetStockMappingListDate(pagination.pageIndex + 1, pageSize, search);

  const totalPageCount = Math.ceil(
    stockMappingListDataByDate?.responseData?.count / pageSize
  );

  // const handleLoad = (data) => {
  //   setSearch(data.search || "");
  // };

  useEffect(() => {
    const responseData = stockMappingListDataByDate?.responseData;

    setNext(responseData?.next === null);
    setPrev(responseData?.previous === null);
  }, [stockMappingListDataByDate]);

  useEffect(() => {
    const responseData =
      stockMappingListDataByDate?.responseData?.results ?? [];
    setDisplayData(responseData ?? []);
  }, [stockMappingListDataByDate]);

  const handleReset = () => {
    setSearch("");
    // setDisplayData(stockMappingListDataByDate);
  };

  const debouncedSetSearch = useCallback(
    debounce((value) => {
      setSearch(value);
      setValue("search", value);
      setPagination({
        pageIndex: 0,
        pageSize: pagination.pageSize,
      })
    }, 500),
    [setValue]
  );

  const StockMappingTableListEntryHeader: ColumnDef<StockMappingEntry>[] = [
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
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data?.row?.original?.symbol}
          </Typography>
        );
      },
    },
    {
      header: "Stock Name",
      accessorKey: "stock_name",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data?.row?.original?.stock_name}
          </Typography>
        );
      },
    },
    {
      header: "Security Type",
      accessorKey: "security_type",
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
            {data?.row?.original?.security_type
              ? data?.row?.original?.security_type.replace("_", " ")
              : "Preference Share"}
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
              fontWeight: 400,
              width: { sm: "80%", md: "60%", lg: "60%" },
            }}
          >
            {Number(data?.row?.original?.face_value).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Number of Share",
      accessorKey: "current_units",
      cell: (data) => {
        return (
          <Typography
            align="right"
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              minWidth: "100px",
              width: { sm: "100%", md: "90%", lg: "80%" },
            }}
          >
            {Number(data?.row?.original?.current_units).toLocaleString()}
          </Typography>
        );
      },
    },

    {
      header: "Paid Up Capital",
      accessorKey: "stock_paid_up_capital",
      cell: (data) => {
        return (
          <Typography
            align="right"
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              minWidth: "100px",
              width: { sm: "80%", md: "60%", lg: "40%" },
            }}
          >
            {Number(
              data?.row?.original?.stock_paid_up_capital
            ).toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Listed/Unlisted",
      accessorKey: "is_stock_listed",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "start",
            }}
          >
            {data?.row?.original?.is_stock_listed ? "Listed" : "Unlisted"}
          </Typography>
        );
      },
    },

    {
      header: "Paid Up Capital (%)",
      accessorKey: "txn_paid_up_limit",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "start",
            }}
          >
            {Number(data?.row?.original?.txn_paid_up_limit).toLocaleString(
              undefined,
              { minimumFractionDigits: 0, maximumFractionDigits: 4 }
            )}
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
              fontWeight: 400,
              textAlign: "start",
            }}
          >
            {Number(data?.row?.original?.txn_scheme_limit).toLocaleString(
              undefined,
              {
                minimumFractionDigits: 0,
                maximumFractionDigits: 4,
              }
            )}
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

        const handleSave = (updatedData: StockMappingEntry) => {};

        return (
          <>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <EditStockModal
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
                    "&:hover": {
                      cursor: "pointer",
                    },
                  }}
                >
                  <Edit
                    sx={{
                      fontSize: "16px",
                      color: theme.palette.grey[900],
                      "&:hover": {
                        color: theme.palette.grey[900],
                      },
                    }}
                  />
                  <Typography
                    fontSize="13px"
                    fontWeight={600}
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
    const [successMsgs, setSuccessMsgs] = useState<string>("");
    const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
    const [errorBarOpen, setErrorBarOpen] = useState<boolean>(false);
    const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);

    const { mutate: deleteStockSetup } = useDeleteStockDetails(
      data?.row?.original?.id
    );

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
                  color="error"
                  variant="contained"
                  onClick={() => handleConfirmDelete()}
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
    <>
    <Box sx={{ mt: 3}}>
      <HeaderDesc title="Stock List" />
        <Box
          // component="form"
          // onSubmit={handleSubmit(handleLoad)}
          sx={{ my: 2, display: "flex", justifyContent: "space-between", alignItems: "end", gap: 2,
           }}
        >
          <SearchText
            title="Search"
            // {...register("search")}
            onChange={(e) => debouncedSetSearch(e.target.value)}
            // onClick={handleSubmit(handleLoad)}
          />
          <Box>
          <ExportButton
            baseURL={`/accounting/api/v1/parameters/stocks/?page=${pagination.pageIndex + 1}&per_page=${pageSize}&search=${search}`}
            filename="StockList.csv"
          />
          </Box>

      </Box>
      <Box>
        {displayData?.length > 0 ? (
          <Box
            sx={{}}
          >
            <ReceiptTable
              columns={StockMappingTableListEntryHeader}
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
    </>
  );
}

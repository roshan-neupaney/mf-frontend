import { useEffect, useState } from "react";
import axios from "axios";
import * as yup from "yup";
import { Empty } from "antd";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { PaginationState, ColumnDef } from "@tanstack/react-table";
import {
  Autocomplete,
  Box,
  Button,
  Input,
  SelectChangeEvent,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import UploadIcon from "@mui/icons-material/Upload";

// import { useGetAllStockBrokerData } from "services/StockBroker/StockBrokerServices";
// import { useGetStockSymbolList } from "services/Stock Transaction/StockTransactionService";
import {
  useGetImportBatchTransactionList,
  usePatchBatchTransactionApproved,
  useSetBatchTransactionFile,
  useGetBatchImportBrokerList
} from "services/BatchTransaction/BatchTransactionServices";
import ExportButton from "components/Button/ExportButton";
import { IndeterminateCheckbox, PostingTable } from "components/Table/PostingTable";
import DropdownWithIcon from "components/Button/DropDown";

type StockBatchUpdate = {
  id: number;
  sebon_charge: number;
  sn: number;
  stock__symbol: string;
  value: number;
  business_date: string;
  transaction_date: string;
  txn_type: string;
  units: number;
  rate: number;
  amount: number;
  stc_type: string;
  commission_amount: string;
  txn_date: string;
  broker_code: string;
  broker_name: string;
};

const BatchImport = () => {
  const theme = useTheme();

  const schema = yup.object().shape({
    broker_code: yup.string().required("Broker Code is required"),
    symbol: yup.string().required("Stock Symbol is required"),
  });

  const [brokerCodeDropdown, setBrokerCodeDropdown] = useState([]);

  const {
    // handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      // broker_code: brokerCodeDropdown[0]?.broker_code || "",
    },
  });

  const trxnOptions = [
    {label: "All", value: "all" },
    {label: "Purchase", value: "purchase"},
    {label: "Sell", value: "sell"}
  ]

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [batchError, setBatchError] = useState<boolean>(false);
  const [batchSuccess, setBatchSuccess] = useState<boolean>(false);
  const [selectedRows, setSelectedRows] = useState<StockBatchUpdate[]>([]);
  const [resetSelection, setResetSelection] = useState<boolean>(false);
  const [uploadDocument, setUploadDocument] = useState<File | null>(null);
  const [trxnType, setTrxnType] = useState<string>("all")

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });

  const stockSymbol = watch("symbol");
  const BrokerCode = watch("broker_code");

  const { data: stockBrokerData } =
    useGetBatchImportBrokerList();

  // const { data: stockSymbolData, refetch: refetchSymbolData } =
  //   useGetStockSymbolList();

  const { mutate: ConfirmBatchUpdateApproved, isPending } =
    usePatchBatchTransactionApproved();
  
  const { mutate: BatchTransactionFile, isPending: FileTrxnPending } = useSetBatchTransactionFile();

  const { data: BatchTransactionData, refetch: BatchTransactionRefetch } =
    useGetImportBatchTransactionList(
      BrokerCode ?? "",
      stockSymbol ?? "",
      pagination.pageIndex + 1,
      pageSize,
      trxnType === "all" ? "" : trxnType
    );

  const handleChangeTrxnType = (e: SelectChangeEvent) => {
    setTrxnType(e.target.value);
    setPagination({pageIndex:0, pageSize:10})
  }

  useEffect(() => {
    if (stockBrokerData) {
      setBrokerCodeDropdown(stockBrokerData.responseData);
    }
    // if (stockSymbolData) {
    //   setStockSymbolDropdown(stockSymbolData.responseData);
    // }
  }, [stockBrokerData]);

  useEffect(() => {
    if (
      brokerCodeDropdown?.length > 0 &&
      (!watch("broker_code") ||
        !brokerCodeDropdown.some(
          (option) => option.broker_code === watch("broker_code")
        ))
    ) {
      reset((prev) => ({
        ...prev,
        broker_code: brokerCodeDropdown[0]?.broker_code,
      }));
    }
  }, [brokerCodeDropdown]);

  const totalPageCount = Math.ceil(
    BatchTransactionData?.responseData?.count / pageSize || 1
  );

  useEffect(() => {
    if (BatchTransactionData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (BatchTransactionData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [BatchTransactionData]);

  const handleBatchUpdateApprove = async (e) => {
    e.preventDefault();
    if (uploadDocument && uploadDocument.size > 1 * 1024 * 1024) {
      setBatchError(true);
      setErrorMsgs("File size exceeds 1MB limit.");
      return;
    }

    const payload = {
    // attached_file: uploadDocument ? uploadDocument : null,
    transaction_list: selectedRows?.map((item) => {
      return  Number(item?.id);
    }) || [],
  };

    ConfirmBatchUpdateApproved(payload, {
      onSuccess: (data) => {
        setBatchSuccess(true);
        const formData = new FormData();
        if (uploadDocument && uploadDocument.size > 0) {
          formData.append("attached_file", uploadDocument);
        }
        if (data?.responseData?.length > 0) {
           data.responseData.forEach((item) => {
            formData.append("transaction_list", item.id);
          });
        }

        // const filePayload = {
        //   attached_file: uploadDocument ? uploadDocument : null,
        //   transaction_list: data?.responseData?.map((item) => (item?.id)),
        // };

        {uploadDocument && uploadDocument.size > 0 && (
          BatchTransactionFile(formData)
        )}

        setResetSelection(!resetSelection);
        setSelectedRows([]);
      },

      onError: (error) => {
       
        setBatchError(true);
        if (axios.isAxiosError(error) && error.response) {
          setErrorMsgs(
            error.response?.data?.details
              ? error.response?.data?.details
              : error.response?.data?.detail
              ? error.response?.data?.detail
              : error.response?.data?.non_field_errors
              ? error.response?.data?.non_field_errors[0]
              : error.response.data.stock_code
              ? error.response.data.stock_code
              : "Error while Approving Batch Update!"
          );
        }
      },
    });
  };

  const handleReset = () => {
    reset();
    BatchTransactionRefetch();
    // setBrokerCodeDropdown(null);
    setTrxnType("all");
  };

  const UploadedPreviewTableHeader: ColumnDef<StockBatchUpdate>[] = [
     {
        id: "select",
        header: ({ table }) => (
          <IndeterminateCheckbox
            {...{
              checked: table.getIsAllPageRowsSelected(),
              indeterminate: table.getIsSomePageRowsSelected(),
              onChange: table.getToggleAllPageRowsSelectedHandler(),
            }}
          />
        ),
        cell: ({ row }) => (
          <div className="px-1">
            <IndeterminateCheckbox
              {...{
                checked: row.getIsSelected(),
                disabled: !row.getCanSelect(),
                indeterminate: row.getIsSomeSelected(),
                onChange: row.getToggleSelectedHandler(),
              }}
            />
          </div>
        ),
      },
    {
      header: "SN",
      accessorKey: "sn",
      cell: ({ row }) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {row.index + 1}
          </Typography>
        );
      },
    },
    {
      header: "Symbol",
      accessorKey: "stock__symbol",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data.row.original.stock__symbol}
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
              textAlign: "left",
              width: { sm: "40%", md: "30%", lg: "35%" },
              textTransform: "capitalize",
              fontSize: "14px",
              fontWeight: 400,
            }}
          >
            {data.row.original.txn_type}
          </Typography>
        );
      },
      footer: () => {
        return (
          <Typography
            sx={{
              textAlign: "left",
              // width: { sm: "40%", md: "30%", lg: "35%" },
              textTransform: "capitalize",
              fontSize: "14px",
              fontWeight: 500,
            }}
          >
            Aggregated Total
          </Typography>
        );
      },
    },
    {
      header: "Broker Code",
      accessorKey: "broker_code",
      cell: (data) => {
        return (
          <Typography
            textAlign="left"
            sx={{ fontSize: "14px", fontWeight: 400 }}
          >
            {data.row.original.broker_code}
          </Typography>
        );
      },
    },
    {
      header: "Transaction Date",
      accessorKey: "transaction_date",
      cell: (data) => {
        return (
          <Typography
            textAlign="left"
            sx={{ fontSize: "14px", fontWeight: 400 }}
          >
            {data.row.original.transaction_date.split(" ")[0]}
          </Typography>
        );
      },
    },

    {
      header: "Quantity",
      accessorKey: "units",
      cell: (data) => {
        return (
          <Typography
            textAlign="right"
            sx={{ width: "45px", fontSize: "14px", fontWeight: 400 }}
          >
            {data.row.original.units}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalQuantity = table.options.data.reduce(
          (acc, val) => acc + val.units,
          0
        );
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: "45px",
            }}
          >
            {totalQuantity?.toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Rate",
      accessorKey: "rate",
      cell: (data) => {
        return (
          <Typography
            sx={{fontSize: "14px", fontWeight: 400, width: "35px", textAlign: "right"}}
          >
            {Number(data.row.original.rate)}
          </Typography>
        );
      },
    },
    {
      header: "Base Amount",
      accessorKey: "amount",
      cell: (data) => {
        return (
          <Typography
            textAlign="right"
            sx={{ fontSize: "14px", fontWeight: 400, width: "75px" }}
          >
            {Number(data.row.original.amount)?.toLocaleString() ?? "-"}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalBaseAmount = table.options.data.reduce(
          (acc, val) => acc + Number(val.amount),
          0
        );
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: { md: "75px", lg: "72px" },
            }}
          >
            {totalBaseAmount?.toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Broker Charge",
      accessorKey: "commission_amount",
      cell: (data) => {
        return (
          <Typography
            textAlign="right"
            sx={{ fontSize: "14px", fontWeight: 400, width: "80px" }}
          >
            {Number(data.row.original.commission_amount)?.toLocaleString()}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalBrokerCommission = table.options.data.reduce(
          (acc, val) => acc + Number(val.commission_amount),
          0
        );
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: { md: "75px", lg: "78px" },
            }}
          >
            {totalBrokerCommission.toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Sebon Charge",
      accessorKey: "sebon_charge",
      cell: (data) => {
        return (
          <Typography
            textAlign="right"
            sx={{ fontSize: "14px", fontWeight: 400, width: "80px" }}
          >
            {Number(data.row.original.sebon_charge)?.toLocaleString()}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalSebonCharge = table.options.data.reduce(
          (acc, val) => acc + Number(val.sebon_charge),
          0
        );
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: { md: "75px", lg: "78px" },
            }}
          >
            {totalSebonCharge?.toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Total Payable Amount",
      accessorKey: "total_payble_amount",
      cell: (data) => {
        
        const payableAmountForPurchase = 
          Number(data.row.original.amount) +
          Number(data.row.original.commission_amount) +
          Number(data.row.original.sebon_charge);

        const payableAmountForSale =
          Number(data.row.original.amount) - 
          (Number(data.row.original.commission_amount) + Number(data.row.original.sebon_charge));

        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              width: "90px",
              textAlign: "right",
            }}
          >
            {/* {payableAmount.toLocaleString()} */}
            {(data.row.original.txn_type === "sell" ? payableAmountForSale : payableAmountForPurchase)?.toLocaleString(
              undefined,
              {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
              }
            )} 
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalPayableAmount = table.options.data.reduce(
          (acc, val) => {
            const payableAmountForPurchase =
              Number(val.amount) +
              Number(val.commission_amount) +
              Number(val.sebon_charge);

            const payableAmountForSale =
              Number(val.amount) -
              (Number(val.commission_amount) + Number(val.sebon_charge));

            return acc + (val.txn_type === "sell" ? payableAmountForSale : payableAmountForPurchase);
          },
          0
        );
        return (
          <Typography
            textAlign="center"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: "90px",
              textAlign: "right",
              // width: { md: "75%", lg: "80%" },
            }}
          >
            {totalPayableAmount?.toLocaleString(undefined, {
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            })}
          </Typography>
        );
      },
    },
  ];

  return (
    <>
      <SuccessBar
        snackbarOpen={batchSuccess}
        setSnackbarOpen={setBatchSuccess}
        message={"Batch Approved Successfully."}
      />
      <ErrorBar
        snackbarOpen={batchError}
        setSnackbarOpen={setBatchError}
        message={errorMsgs}
      />

      <Box sx={{ mt: 3, width: "100%" }} component="form">
        <HeaderDesc title="Filter Details" />

        <Box sx={{ display: "flex", gap: 2 }}>
          <Box sx={{ mt: 2, width: "300px" }}>
            <TypographyLabel title="Broker Code" />
            <Controller
              name="broker_code"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  size="small"
                  options={brokerCodeDropdown}
                  getOptionLabel={(option) =>
                    `${option.broker_name} (${option.broker_code})`
                  }
                  value={
                    brokerCodeDropdown?.find(
                      (option) => option.broker_code === field.value
                    ) || null
                  }
                  onChange={(event, value) => {
                    if (value) {
                      field.onChange(value.broker_code);
                      setSelectedRows([]);
                      setResetSelection(!resetSelection);
                    } else {
                      field.onChange("");
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      error={!!errors.broker_code}
                      helperText={errors.broker_code?.message?.toString()}
                    />
                  )}
                />
              )}
            />
          </Box>
          {/* <Box sx={{ mt: 2, width: "100%" }}>
            <TypographyLabel title="Stock Symbol" />
            <Controller
              name="symbol"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  size="small"
                  options={stockSymbolDropdown}
                  getOptionLabel={(option) =>
                    `${option.stock_name} (${option.symbol})`
                  }
                  value={
                    stockSymbolDropdown.find(
                      (option) => option.symbol === field.value
                    ) || null
                  }
                  onChange={(event, value) => {
                    if (value) {
                      field.onChange(value.symbol);
                    } else {
                      field.onChange(null);
                    }
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      error={!!errors.symbol}
                      helperText={errors.symbol?.message?.toString()}
                    />
                  )}
                />
              )}
            />
          </Box> */}

          <Box sx={{alignSelf: "flex-end"}}>
            <TypographyLabel title="Upload Document (Limit: 1MB)" />
            <Button
              variant="outlined"
              component="label"
              size="small"
              sx={{
                //  width: "200px",
                // height: "auto",
                padding: "4px 8px",
                backgroundColor: theme.palette.grey[100],
                
                color: theme.palette.primary[800],
                textTransform: "none",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
    
              }}
            >
              <UploadIcon />{" "}
              {uploadDocument ? uploadDocument.name : "Choose File"}
              <Input
                type="file"
                inputProps={{ accept: ".pdf,.csv,.xlsx,.jpg,.jpeg,.png,.svg,.webp" }}
                onChange={(e) => {
                  const target = e.target as HTMLInputElement;
                  if (target.files && target.files.length > 0) {               
                    setUploadDocument(target.files[0]);
                  } else {
                    setUploadDocument(null);
                  }
                }}
                sx={{ display: "none" }}
              />
            </Button>
          </Box>

        </Box>
    
        <Box sx={{mt:1}}>             
          <DropdownWithIcon
            options={trxnOptions}
            value={trxnType}
            onChange={handleChangeTrxnType}
          />
        </Box>

        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "end", mb: 1,
           }}>
          <HeaderDesc title="Batch Import List" />
          <ExportButton
            baseURL={`/accounting/api/v1/batch-update/stock-bond-confirm-update/?broker_code=${BrokerCode ?? ""}&symbol=${stockSymbol ?? ""}&page=${pagination.pageIndex + 1}&per_page=${pageSize}&txn_type=${trxnType === "all" ? "" : trxnType}`}
            filename="Batch Import Approval.csv"
            />
            </Box>

          <Box>
            {BatchTransactionData?.responseData?.results?.length > 0 ? (
              <Box>
                <PostingTable
                  columns={UploadedPreviewTableHeader}
                  data={BatchTransactionData?.responseData?.results ?? []}
                  setSelectedRows={setSelectedRows}
                  prev={prev}
                  next={next}
                  pagination={pagination}
                  pageCount={totalPageCount}
                  setPageSize={setPageSize}
                  setPagination={setPagination}
                  resetSelectionTrigger={resetSelection}
                  // isFooter={true}
                />
                {selectedRows?.length > 0 && BrokerCode && (
                  <Box mt={0}>
                    <RoundedButton
                      title1="Approved Batch Update"
                      onClick1={handleBatchUpdateApprove}
                      loading={isPending || FileTrxnPending}
                    />
                  </Box>
                )}
              </Box>
            ) : (
              <Box>
                <ReceiptTable columns={UploadedPreviewTableHeader} data={[]} />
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
                  </Typography>{" "}
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default BatchImport;

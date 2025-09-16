import { useEffect, useRef, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { Empty } from "antd";
import axios, { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState, ColumnDef } from "@tanstack/react-table";
import {
  Autocomplete,
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  styled,
  useTheme,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Modal,
  Select,
} from "@mui/material";
import { Delete, Edit } from "@mui/icons-material";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import Auth from "utils/Auth";
import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import { useGetAllStockBrokerData } from "services/StockBroker/StockBrokerServices";
import { usePatchBatchTransaction } from "services/BatchTransaction/BatchTransactionServices";

type LTPUpdate = {
  sebon_charge: number;
  stock_comm: number;
  sn: number;
  symbol: string;
  value: number;
  business_date: string;
  buy_sell: string;
  quantity: number;
  rate: number;
  amount: number;
  stc_type: string;
  transaction_date: string;
};

interface FileInput {
  lastModified?: number;
  lastModifiedDate?: Date;
  name: string;
  size: number;
  type: string;
  webkitRelativePath?: string;
}

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});

const salesValidationSchema = yup.object().shape({
  buy_sell: yup.string().optional().label("Transaction Type is required"),
  quantity: yup.number().optional().label("Quantity is required"),
  rate: yup.number().optional().label("Rate is required"),
  amount: yup.number().optional().label("Amount is required"),
  stock_comm: yup.number().label("Broker Charge is required."),
  sebon_charge: yup.number().required("Sebon Charge is required."),
});

const BatchImport = () => {
  const theme = useTheme();
  const todayDate = dayjs();
  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);
  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate?.toString());

  const schema = yup.object().shape({
    broker_code: yup.string().required("Broker Code is required"),
  });

  const {
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      broker_code: null,
    },
  });

  const hiddenFileInput = useRef(null);
  const [date, setDate] = useState(todayDate);
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [uploadData, setUploadData] = useState(null);
  const [file, setFile] = useState<File | null>(null);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [batchError, setBatchError] = useState<boolean>(false);
  const [fileUpload, setFileUpload] = useState<FileInput>(null);
  const [batchSuccess, setBatchSuccess] = useState<boolean>(false);
  const [isPendingState, setIsPendingState] = useState<boolean>(false);
  const [brokerCodeDropdown, setBrokerCodeDropdown] = useState<any[]>([]);
  const [errorSnackbarOpen, setErrorSnackbarOpen] = useState<boolean>(false);
  const [successSnackbarOpen, setSuccessSnackbarOpen] =
    useState<boolean>(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });

  const BrokerCode = watch("broker_code");

  const { data: stockBrokerData, refetch: refetchStockBroker } =
    useGetAllStockBrokerData();

  const toalPageCount = Math.ceil(1);

  useEffect(() => {
    if (stockBrokerData) {
      setBrokerCodeDropdown(stockBrokerData.responseData);
    }
  }, [stockBrokerData]);

  useEffect(() => {
    if (uploadData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (uploadData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [uploadData]);

  const handleCSVUpload = async (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
    setFileUpload(uploadedFile);
  };

  const handleFileUpload = async (data) => {
    setIsPendingState(true);
    try {
      const formData = new FormData();

      formData.append("file", file ? file : null);
      formData.append("import_date", date.format("YYYY-MM-DD"));
      formData.append("broker_code", data.broker_code);
      const headers = {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${Auth.getAccessToken()}`,
      };

      const response = await axios.post(
        `${BASE_URL}/accounting/api/v1/batch-update/stock-bond-batch-update/`,
        formData,
        {
          headers: headers,
        }
      );

      if (response.data.isSuccess) {
        setUploadData(response.data);
        setSuccessSnackbarOpen(true);
        setIsPendingState(false);
      } else {
        setErrorMsgs("Error occured while uploading file");
        setErrorSnackbarOpen(true);
      }
    } catch (error) {
      setIsPendingState(false);
      if (isAxiosError(error) && error.response) {
        setErrorMsgs(
          error?.response?.data?.message
            ? error?.response?.data?.message
            : error?.response?.data?.file
            ? error?.response?.data?.file
            : error?.response?.data?.details
            ? error?.response?.data?.details
            : error?.response?.data?.responseData.error
            ? `${error?.response?.data?.responseData.error} is missing in the file`
            : "Error occured while uploading file."
        );
        setErrorSnackbarOpen(true);
      }
    }
  };

  const handleFileUploadClick = () => {
    hiddenFileInput.current.click();
  };

  const { mutate: handleConfirmBatchUpdate, isPending: isBatchUpdatePending } =
    usePatchBatchTransaction();

  const handleConfirmBatchUpdateClick = async (e) => {
    e.preventDefault();

    const payload = uploadData?.responseData?.map((item) => {
      return {
        symbol: item.symbol,
        quantity: item.quantity,
        rate: item.rate,
        amount: item.amount,
        buy_sell: item.buy_sell,
        transaction_date: item.transaction_date,
        commission_amount: item.stock_comm,
        broker_code: BrokerCode,
        sebon_charge: item.sebon_charge,
      };
    });

    handleConfirmBatchUpdate(payload, {
      onSuccess: () => {
        setSuccessSnackbarOpen(true);
        setUploadData([]);
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMsgs(
            error?.response?.data?.details
              ? error?.response?.data?.details
              : error?.response?.data?.non_field_errors
              ? error?.response?.data?.non_field_errors[0]
              : "Error on Submitting Batch Transaction Data."
          );
          setErrorSnackbarOpen(true);
        }
      },
    });
  };

  // Edit Modal Component

  const EditModal = ({
    open,
    setOpen,
    data,
  }: {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    data: any;
  }) => {
    const {
      handleSubmit,
      setValue,
      reset,
      control,
      formState: { errors },
    } = useForm({
      resolver: yupResolver(salesValidationSchema),
      defaultValues: {
        buy_sell: data?.buy_sell || "",
        quantity: data?.quantity || "",
        rate: data?.rate || "",
        amount: data?.amount || "",
        stock_comm: data?.stock_comm || "",
        sebon_charge: data?.sebon_charge || "",
      },
    });

    const handleClose = () => {
      reset();
      setOpen(false);
    };

    const theme = useTheme();
    const [errorbar, setErrorbar] = useState(false);
    const [successbar, setSuccessbar] = useState(false);

    const handleChange = (
      event: React.ChangeEvent<
        | HTMLInputElement
        | HTMLTextAreaElement
        | { name?: string; value: unknown }
      >
    ) => {
      const { name, value } = event.target;
      if (
        name === "buy_sell" ||
        name === "quantity" ||
        name === "rate" ||
        name === "amount" ||
        name === "stock_comm" ||
        name === "sebon_charge"
      ) {
        setValue(name, value as string);
      }
    };

    const handleConfirmEdit = (formData: any) => {
      setUploadData((prevUploadData) => {
        const updatedData = prevUploadData?.responseData.map((item) => {
          if (item.id === data.id) {
            return {
              ...item,
              ...formData,
            };
          }
          return item;
        });
        return {
          ...prevUploadData,
          responseData: updatedData,
        };
      });

      setSuccessbar(true);
      setOpen(false);
    };

    return (
      <>
        <SuccessBar
          snackbarOpen={successbar}
          setSnackbarOpen={setSuccessbar}
          message="Successfully Updated!"
        />
        <ErrorBar
          snackbarOpen={errorbar}
          setSnackbarOpen={setErrorbar}
          message="Error Occured while Updating Data"
        />

        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
          <DialogTitle sx={{ textDecoration: "underline" }}>
            Edit Details
          </DialogTitle>
          <DialogContent>
            <Box component="form">
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  mt: 0.5,
                }}
              >
                <Controller
                  name="buy_sell"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      size="small"
                      fullWidth
                      disabled
                      onChange={(event) => {
                        field.onChange(event);
                        handleChange(
                          event as React.ChangeEvent<
                            HTMLInputElement | HTMLTextAreaElement
                          >
                        );
                      }}
                    >
                      <MenuItem value="purchase">Purchase</MenuItem>
                      <MenuItem value="sell">Sell</MenuItem>
                    </Select>
                  )}
                />
                <Controller
                  name="quantity"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      size="small"
                      {...field}
                      label="Quantity"
                      disabled
                      error={!!errors.quantity}
                      helperText={errors.quantity?.message}
                      onChange={handleChange}
                    />
                  )}
                />
                <Controller
                  name="rate"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      size="small"
                      disabled
                      {...field}
                      label="Rate"
                      error={!!errors.rate}
                      helperText={errors.rate?.message}
                      onChange={handleChange}
                    />
                  )}
                />
                <Controller
                  name="amount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      size="small"
                      disabled
                      InputProps={{ readOnly: true }}
                      {...field}
                      label="Amount"
                      error={!!errors.amount}
                      helperText={errors.amount?.message}
                      onChange={handleChange}
                    />
                  )}
                />
                <Controller
                  name="stock_comm"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      size="small"
                      // InputProps={{ readOnly: true }}
                      {...field}
                      label="Broker Charge"
                      error={!!errors.stock_comm}
                      helperText={errors.stock_comm?.message}
                      onChange={handleChange}
                    />
                  )}
                />
                <Controller
                  name="sebon_charge"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      size="small"
                      // InputProps={{ readOnly: true }}
                      {...field}
                      label="Sebon Charge"
                      error={!!errors.sebon_charge}
                      helperText={errors.sebon_charge?.message}
                      onChange={handleChange}
                    />
                  )}
                />
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ padding: "0 24px 24px 0" }}>
            <Button
              variant="outlined"
              onClick={handleClose}
              sx={{
                color: theme.palette.secondary.main,
                mt: 1,
                borderRadius: 10,
                lineHeight: "20px",
              }}
            >
              Cancel
            </Button>
            <RoundedButton
              title1="Confirm"
              onClick1={handleSubmit(handleConfirmEdit)}
            />
          </DialogActions>
        </Dialog>
      </>
    );
  };

  const BatchUpdateTableHeader: ColumnDef<LTPUpdate>[] = [
    {
      header: "S.N",
      accessorKey: "sn",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data.row.index + 1}
          </Typography>
        );
      },
    },

    {
      header: "Symbol",
      accessorKey: "symbol",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data.row.original.symbol}
          </Typography>
        );
      },
    },
    {
      header: "Type",
      accessorKey: "buy_sell",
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
            {data.row.original.buy_sell === "purchase" ? "Purchase" : "Sell"}
          </Typography>
        );
      },
      footer: () => {
        return (
          <Typography
            sx={{
              textAlign: "left",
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
      header: "Transaction Date",
      accessorKey: "transaction_date",
      cell: (data) => {
        return (
          <Typography
            sx={{
              textAlign: "left",
              textTransform: "capitalize",
              fontSize: "14px",
              fontWeight: 400,
            }}
          >
            {data.row.original.transaction_date.split("T")[0]}
          </Typography>
        );
      },
    },
    {
      header: "Quantity",
      accessorKey: "quantity",
      cell: (data) => {
        return (
          <Typography
            textAlign="left"
            sx={{
              fontSize: "14px",
              fontWeight: 400,
            }}
          >
            {data.row.original.quantity}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalQuantity = table.options.data.reduce(
          (acc, val) => acc + val.quantity,
          0
        );
        return (
          <Typography
            textAlign="left"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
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
            textAlign="left"
            sx={{
              fontSize: "14px",
              fontWeight: 400,
            }}
          >
            {data.row.original.rate?.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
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
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              width: { md: "75%", lg: "85%" },
            }}
          >
            {data.row.original.amount?.toLocaleString()}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalAmount = table.options.data.reduce(
          (acc, val) => acc + val.amount,
          0
        );
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: { md: "75%", lg: "85%" },
            }}
          >
            {totalAmount?.toLocaleString()}
          </Typography>
        );
      },
    },
    {
      header: "Broker Charge",
      accessorKey: "stock_comm",
      cell: (data) => {
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              width: { md: "75%", lg: "85%" },
            }}
          >
            {data.row.original.stock_comm?.toLocaleString()}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalBrokerCommission = table.options.data.reduce(
          (acc, val) => acc + val.stock_comm,
          0
        );
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: { md: "75%", lg: "85%" },
            }}
          >
            {totalBrokerCommission?.toLocaleString()}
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
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              width: { md: "75%", lg: "85%" },
            }}
          >
            {data.row.original.sebon_charge?.toLocaleString()}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalSebonCharge = table.options.data.reduce(
          (acc, val) => acc + val.sebon_charge,
          0
        );
        return (
          <Typography
            textAlign="right"
            sx={{
              fontSize: "14px",
              fontWeight: 500,
              width: { md: "75%", lg: "85%" },
            }}
          >
            {totalSebonCharge?.toLocaleString()}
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

        return (
          <>
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <EditModal
                open={editOpen}
                setOpen={setEditOpen}
                data={data.row.original}
                // onSave={handleSave}
              />

              <Box sx={{ display: "flex", flexDirection: "row" }}>
                <Box
                  onClick={handleEdit}
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 0.2,
                    fontSize: "14px",
                    fontWeight: "400",
                    "&:hover": {
                      cursor: "pointer",
                    },
                  }}
                >
                  <Edit sx={{ fontSize: "14px" }} />
                  <Typography fontSize="14px" fontWeight="500">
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

  // Delete Button Component
  const ActionCell = ({ data }) => {
    const theme = useTheme();
    const [successBarOpen, setSuccessBarOpen] = useState<boolean>(false);
    const [errorBarOpen, setErrorBarOpen] = useState<boolean>(false);

    const [confirmOpen, setConfirmOpen] = useState(false);

    const handleDelete = () => {
      setConfirmOpen(true);
    };

    const handleConfirmDelete = (T_ID: number) => {
      setUploadData((prevUploadData) => ({
        ...prevUploadData,
        responseData: prevUploadData?.responseData?.filter(
          (item) => item.id !== T_ID
        ),
      }));
    };

    const handleConfirmClose = () => {
      setConfirmOpen(false);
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
              Are you sure you want to Delete{" "}
              <span style={{ fontWeight: 500 }}>
                {data.row.original.symbol}
              </span>
              ?
            </Typography>
            <Box
              sx={{ mt: 2, display: "flex", justifyContent: "space-around" }}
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
                onClick={() => handleConfirmDelete(data.row.original.id)}
              >
                Confirm
              </Button>
            </Box>
          </Box>
        </Modal>

        <Box>
          <Box sx={{ display: "flex", flexDirection: "row", gap: 1.5 }}>
            <Box
              onClick={handleDelete}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: 0,
                "&:hover": {
                  cursor: "pointer",
                },
              }}
            >
              <Delete
                color="error"
                sx={{ fontSize: "14px", ml: 1.5, fontWeight: "400" }}
              />
              <Typography fontSize="14px" fontWeight="500">
                Delete
              </Typography>
            </Box>
          </Box>
        </Box>
      </>
    );
  };

  const handleReset = () => {
    refetchStockBroker();
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={12} md={12} lg={12}>
        <SuccessBar
          snackbarOpen={successSnackbarOpen}
          setSnackbarOpen={setSuccessSnackbarOpen}
          message={"Details Uploaded Successfully."}
        />
        <ErrorBar
          snackbarOpen={errorSnackbarOpen}
          setSnackbarOpen={setErrorSnackbarOpen}
          message={errorMsgs}
        />

        <SuccessBar
          snackbarOpen={batchSuccess}
          setSnackbarOpen={setBatchSuccess}
          message={"Batch Updated Successfully."}
        />
        <ErrorBar
          snackbarOpen={batchError}
          setSnackbarOpen={setBatchError}
          message={errorMsgs}
        />

        <Box sx={{ mt: 1 }} component="form">
          <HeaderDesc title="Upload Details" />
          <Box sx={{ mt: 2, width: "100%" }}>
            <TypographyLabel title="Transaction Date" />
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <Box>
                <DatePicker
                  format="YYYY-MM-DD"
                  maxDate={todayDate}
                  value={date}
                  onChange={(newValue) => setDate(newValue)}
                  slotProps={{
                    textField: {
                      size: "small",
                      sx: {
                        borderRadius: 2,
                        "& .MuiInputBase-root": {
                          borderRadius: 2,
                        },
                        "& fieldset": {
                          borderRadius: 2,
                        },
                      },
                    },
                  }}
                  minDate={dayjs(
                    dayCloseNAVDate ? MinDaycloseDate : allotmentDate
                  )}
                  sx={{
                    "& .MuiSvgIcon-root": {
                      width: "16px",
                      height: "16px",
                    },
                  }}
                />
              </Box>
            </LocalizationProvider>
          </Box>

          <Box sx={{ mt: 2, width: 230 }}>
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
                    brokerCodeDropdown.find(
                      (option) => option.broker_code === field.value
                    ) || null
                  }
                  onChange={(event, value) => {
                    if (value) {
                      field.onChange(value.broker_code);
                    } else {
                      field.onChange(null);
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

          <Box sx={{ mt: 2 }}>
            <TypographyLabel title="Floorsheet File" />
            <Button
              variant="outlined"
              startIcon={<AttachFileIcon />}
              onClick={handleFileUploadClick}
              sx={{
                borderRadius: 2,
                width: 230,
                borderColor: theme.palette.secondary[700],
                color: theme.palette.primary[1100],
                textTransform: "none",
              }}
            >
              {fileUpload ? fileUpload.name : "Select a File"}

              <VisuallyHiddenInput
                type="file"
                hidden
                ref={hiddenFileInput}
                sx={{ display: "none" }}
                accept=".csv , application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={handleCSVUpload}
              />
            </Button>
            <Box mt={1}>
              <RoundedButton
                title1="Upload"
                onClick1={handleSubmit(handleFileUpload)}
                loading={isPendingState}
              />
            </Box>
          </Box>

          <Box sx={{ mt: 4 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "end",
                // maxWidth: "1900px",
                // width: { md: "105%", lg: "180%", xl: "180%" },
              }}
            >
              <HeaderDesc title="Upload Preview" />
              {/* <ExportButton
              baseURL={`/accounting/api/v1/batch-update/stock-bond-batch-update/?broker_code=${BrokerCode}&page=${pagination.pageIndex + 1}&per_page=${pagination.pageSize}&import_date=${date.format("YYYY-MM-DD")}`}
              filename="Upload Preview.csv"
              /> */}
            </Box>
            <Box sx={{ mt: 1, width: "100%" }}>
              {uploadData?.responseData?.length > 0 ? (
                <Box
                  sx={{
                    // maxWidth: "1500px",
                    // width: { md: "105%", lg: "180%", xl: "180%" },
                  }}
                >
                  <ReceiptTable
                    columns={BatchUpdateTableHeader}
                    data={uploadData?.responseData ?? []}
                    pagination={pagination}
                    setPagination={setPagination}
                    pageCount={toalPageCount}
                    next={next}
                    prev={prev}
                    isFooter={true}
                  />

                  <Box mt={2}>
                    <RoundedButton
                      title1="Confirm Batch Update"
                      onClick1={handleConfirmBatchUpdateClick}
                      loading={isBatchUpdatePending}
                    />
                  </Box>
                </Box>
              ) : (
                <Box
                  sx={{
                    // maxWidth: "1500px",
                    // width: { md: "100%", lg: "150%", xl: "150%" },
                  }}
                >
                  <ReceiptTable 
                  columns={BatchUpdateTableHeader} 
                  data={[]} 
                  />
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
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
};

export default BatchImport;

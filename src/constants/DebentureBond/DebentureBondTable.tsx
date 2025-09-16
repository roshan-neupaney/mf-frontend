import React, { useEffect, useState } from "react";
import axios from "axios";
import * as yup from "yup";
import create from "zustand";
import dayjs, { Dayjs } from "dayjs";
import { devtools } from "zustand/middleware";
import { ColumnDef } from "@tanstack/react-table";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  useTheme,
  TableContainer,
  Paper,
  Table,
  TableRow,
  IconButton,
} from "@mui/material";

import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";

import { colorTokens } from "../../theme";
import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import {
  DefTableBody,
  DefTableCell,
  DefTableHead,
} from "components/Table/TanstackTable";

import { useGetAllStockBrokerData } from "services/StockBroker/StockBrokerServices";
import { usePatchBondAndDebentureSalesData } from "services/BondAndDebenture/BondAndDebenture";

interface BondSaleEntry {
  id?: number;
  txn_price: number;
  remarks: string;
  broker?: number;
  txn_date: string;
  txn_units: number;
  bond_name?: string;
  coupon_rate?: string;
  effective_rate?: string;
  invested_amount?: string;
  coupon_frequency?: number;
  bond_and_debenture: number;
  days_until_maturity?: number;
  amount?: string;
  maturity_date?: string;
}
interface BondSalesStore {
  localSaleEntries: BondSaleEntry[];
  addEntry: (entry: BondSaleEntry) => void;
  removeEntry: (id: number) => void;
  clearEntries: () => void;
}

export const useBondSalesStore = create<BondSalesStore>()(
  devtools((set) => ({
    localSaleEntries: [],
    addEntry: (entry) =>
      set((state) => ({
        localSaleEntries: [
          ...state.localSaleEntries,
          { ...entry, id: Date.now() },
        ],
      })),
    removeEntry: (id) =>
      set((state) => ({
        localSaleEntries: state.localSaleEntries.filter(
          (entry) => entry.id !== id
        ),
      })),
    clearEntries: () => set({ localSaleEntries: [] }),
  }))
);

const salesValidationSchema = yup.object().shape({
  sales_units: yup
    .number()
    .required("Sold Units is required")
    .positive()
    .integer(),
  sale_price: yup.number().required("Selling Price is required").positive(),
  broker_name: yup.string().required("Broker Name is required").optional(),
  sale_date: yup.date().required("Sale Date is required").nullable(),
  remarks: yup.string().required("Sales Remarks is required"),
});

interface ModalData {
  [key: string]: string;
}

// export const formatDateToSimple = (dateString: string): string => {
//   const date = new Date(dateString);
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0");
//   const day = String(date.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
// };

const ViewModal = ({
  open,
  setOpen,
  data,
  modalData,
}: {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  data: { id: number };
  modalData: ModalData;
}) => {
  const {
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(salesValidationSchema),
  });

  // const theme = useTheme();

  // const [brokerList, setBrokerList] = useState([]);
  // const [errorbar, setErrorbar] = useState<boolean>(false);
  // const [errorMessage, setErrorMessage] = useState<string>("");
  // const [successbar, setSuccessbar] = useState<boolean>(false);

  const handleClose = () => {
    reset();
    setOpen(false);
  };

  // const { addEntry } = useBondSalesStore();
  // const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  // const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  // const { data: brokerData, isSuccess } = useGetAllStockBrokerData();

  // const brokerOptions = brokerData?.responseData?.map((item) => ({
  //   broker_id: item.id,
  //   broker_name: item.broker_name,
  //   broker_code: item.broker_code,
  // }));

  // const findStatus = modalData["Status"];
  // const CouponRate = modalData["Coupon Rate"];
  // const BondName = modalData["Name"];
  // const WACCrate = modalData["WACC Rate"];
  // const InvestAmount = modalData["Invested Amount"];
  // const MaturityDate = modalData["Maturity Date"];
  // const DaysUntilMaturity = modalData["Days Until Maturity"];

  // useEffect(() => {
  //   if (isSuccess) {
  //     setBrokerList(brokerOptions);
  //   }
  // }, [isSuccess]);

  // const handleLocalSubmit = (formData: Record<string, any>) => {
  //   const temp1 = {
  //     txn_units: formData.sales_units,
  //     txn_price: formData.sale_price,
  //     remarks: formData.remarks,
  //     txn_date: formatDateToSimple(
  //       formData.sale_date ? formData.sale_date : new Date()
  //     ),
  //     bond_and_debenture: data.id,
  //     broker: Number(formData.broker_name),
  //     bond_name: BondName,
  //     coupon_rate: CouponRate,
  //     effective_rate: WACCrate,
  //     invested_amount: InvestAmount,
  //     maturity_date: MaturityDate,
  //     days_until_maturity: Number(DaysUntilMaturity),
  //   };
  //   const temp2 = {
  //     ...temp1,
  //     bond_and_debenture: data.id,
  //   };
  //   const tempData = findStatus === "Listed" ? temp1 : temp2;

  //   addEntry(tempData);

  //   reset({
  //     sales_units: formData.sales_units,
  //     sale_price: formData.sale_price,
  //     remarks: formData.remarks,
  //   });
  // };

  return (
    <>
      {/* <SuccessBar
        snackbarOpen={successbar}
        setSnackbarOpen={setSuccessbar}
        message="Units Sell Successfully"
      />
      <ErrorBar
        snackbarOpen={errorbar}
        setSnackbarOpen={setErrorbar}
        message={errorMessage}
      /> */}

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
        <DialogTitle sx={{ textDecoration: "underline" }}>Details</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            {/* <Grid item xs={12} md={6}>
              <Typography variant="h6">Sales Details</Typography>
              <form>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    mt: 0.5,
                  }}
                >
                  <Controller
                    name="sales_units"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        size="medium"
                        {...field}
                        label="Sold Units"
                        // error={!!errors.sales_units}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (/^-?\d*\.?\d{0,2}$/.test(value)) {
                            field.onChange(value);
                          }
                        }}
                        error={!!errors.sales_units || Number(field.value) < 0}
                        helperText={
                          errors.sales_units?.message?.toString() ||
                          (Number(field.value) < 0
                            ? "Negative value is not acceptable"
                            : "")
                        }
                      />
                    )}
                  />
                  <Controller
                    name="sale_price"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        size="medium"
                        {...field}
                        label="Selling Price"
                        onChange={(e) => {
                          const value = e.target.value;
                          field.onChange(value);
                        }}
                        error={!!errors.sale_price || Number(field.value) < 0}
                        helperText={
                          errors.sale_price?.message?.toString() ||
                          (Number(field.value) < 0
                            ? "Negative value is not acceptable"
                            : "")
                        }
                      />
                    )}
                  />

                  {findStatus === "Listed" ? (
                    <Controller
                      name="broker_name"
                      control={control}
                      render={({ field }) => (
                        <Autocomplete
                          {...field}
                          size="medium"
                          options={brokerList}
                          getOptionLabel={(option) =>
                            `${option.broker_name} (${option.broker_code})`
                          }
                          value={
                            brokerList.find(
                              (option) => option.broker_id === field.value
                            ) || null
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Broker Name"
                              error={!!errors.broker_name}
                              helperText={errors.broker_name?.message}
                            />
                          )}
                          onChange={(e, value) => {
                            field.onChange(value ? value?.broker_id : "");
                          }}
                        />
                      )}
                    />
                  ) : null}

                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Controller
                      name="sale_date"
                      control={control}
                      defaultValue={null}
                      render={({ field }) => (
                        <DatePicker<Dayjs>
                          label="Sale Date"
                          {...field}
                          sx={{
                            width: "100%",
                            "& .MuiSvgIcon-root": {
                              width: "26px",
                              height: "26px",
                            },
                          }}
                          slotProps={{ textField: { size: "small" } }}
                          value={
                            field.value ? dayjs(field.value) : dayjs(new Date())
                          }
                          onChange={(date) => field.onChange(date)}
                          minDate={dayjs(
                            dayCloseNAVDate ? dayCloseNAVDate : allotmentDate
                          )}
                        />
                      )}
                    />
                  </LocalizationProvider>

                  <Controller
                    name="remarks"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        size="medium"
                        {...field}
                        label="Sales Remarks"
                        multiline
                        rows={3}
                        error={!!errors.remarks}
                        helperText={errors.remarks?.message}
                      />
                    )}
                  />
                </Box>
              </form>
            </Grid> */}
            <Grid item xs={12} md={12}>
              <Box>
                {Object.entries(modalData).map(([key, value]) => (
                  <Box
                    key={key}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2">{key}</Typography>
                    <Typography variant="body1">{String(value)}</Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        {/* <DialogActions sx={{ pb: 3, px: 3 }}>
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
            title1="Add Bond"
            onClick1={handleSubmit(handleLocalSubmit)}
          />
        </DialogActions> */}
      </Dialog>
    </>
  );
};

export interface DebentureTableListHeaders {
  status: string;
  id: number;
  bond_name: string;
  broker_code: string;
  broker_name: string;
  invested_amount: string;
  type: string;
  cumm_units: string;
  purchase_price: string;
  coupon: string;
  purchase_date: string;
  maturity_date: string;
  coupon_rate: string;
  collection_date: string;
  coupon_amount: string;
  premium_amortization: string;
  days_until_interest: string;
  coupon_frequency: string;
  remaining_units: string;
  days_until_maturity: string;
  effective_rate: string;
  issue_date: string;
  face_value: string;
  bond_status: string;
  auto_book_coupon: boolean;
  auto_book_amortization: boolean;
  created_at: string;
  security: string;
  authorized_by: string;
  entered_by: string;
}

export const DebentureTableList: ColumnDef<DebentureTableListHeaders>[] = [
  {
    header: "SN",
    accessorKey: "sn",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.index + 1}
        </Typography>
      );
    },
  },
  // {
  //   header: "Issue Date",
  //   accessorKey: "issue_date",
  //   cell: (data) => {
  //     return (
  //       <Typography
  //         sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
  //       >
  //         {data.row.original.issue_date || "N/A"}
  //       </Typography>
  //     );
  //   },
  // },
  {
    header: "Name",
    accessorKey: "bond_name",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
        >
          {data.row.original.bond_name || "N/A"}
        </Typography>
      );
    },
  },

  {
    header: "Coupon Rate",
    accessorKey: "coupon_rate",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.original.coupon_rate || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Coupon Frequency",
    accessorKey: "coupon_frequency",
    cell: (data) => {
      const couponFrequency =
        Number(data.row.original.coupon_frequency) === 12
          ? "Monthly"
          : Number(data.row.original.coupon_frequency) === 3
          ? "Quarterly"
          : Number(data.row.original.coupon_frequency) === 2
          ? "Semi Annually"
          : "Annually";
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {couponFrequency}
        </Typography>
      );
    },
  },
  {
    header: "Units",
    accessorKey: "cumm_units",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {parseInt(data.row.original?.cumm_units ?? "-")}
        </Typography>
      );
    },
  },
  {
    header: "WACC Rate",
    accessorKey: "effective_rate",
    cell: (data) => {
      return (
        <Typography
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            width: "65px",
            fontSize: "14px",
            fontWeight: 400,
          }}
        >
          {Number(
            data.row.original?.effective_rate
              ? data.row.original?.effective_rate
              : "-"
          ).toLocaleString(undefined, {
            minimumFractionDigits: 4,
            maximumFractionDigits: 4,
          })}
        </Typography>
      );
    },
  },
  {
    header: "Invested Amount",
    accessorKey: "invested_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            width: "95px",
            fontSize: "14px",
            fontWeight: 400,
          }}
        >
          {Number(data.row.original.invested_amount || "-").toLocaleString()}
        </Typography>
      );
    },
  },
  // {
  //   header: "Maturity Date",
  //   accessorKey: "maturity_date",
  //   cell: (data) => {
  //     return (
  //       <Typography
  //         sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
  //       >
  //         {data.row.original.maturity_date || "N/A"}
  //       </Typography>
  //     );
  //   },
  // },
  {
    header: "Days To Maturity",
    accessorKey: "days_until_maturity",
    cell: (data) => {
      return (
        <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
          {data.row.original.days_until_maturity
            ? data.row.original.days_until_maturity
            : "-"}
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
    header: "Actions",
    accessorKey: "actions",
    cell: (data) => {
      const [open, setOpen] = useState<boolean>(false);
      const handleView = () => {
        setOpen(true);
      };

      const security =
        data.row.original.security === "bond"
          ? "Government Bonds"
          : data.row.original.security === "debenture"
          ? "Corporate Debentures"
          : "-";

      const Types =
        data.row.original.type === "held_to_maturity"
          ? "Held To Maturity"
          : data.row.original.type === "trading_securities"
          ? "Trading Securities"
          : "-";

      const modalData = {
        Name: data.row.original.bond_name || "N/A",
        "Security ": security || "N/A",
        "Type ": Types || "N/A",
        Status:
          data.row.original.bond_status === "listed" ? "Listed" : "Unlisted",

        "Face Value": data.row.original.face_value || "N/A",
        "Coupon Rate": data.row.original.coupon_rate || "N/A",
        "Coupon Frequency":
          Number(data.row.original.coupon_frequency) === 12
            ? "Monthly"
            : Number(data.row.original.coupon_frequency) === 3
            ? "Quarterly"
            : Number(data.row.original.coupon_frequency) === 2
            ? "Semi Annually"
            : "Annually",
        "Issue Date": data.row.original.issue_date || "N/A",
        "Maturity Date": data.row.original.maturity_date || "N/A",
        "Auto Book Coupon": data.row.original.auto_book_coupon
          ? "Enabled"
          : "Disabled",
        "Auto Book Amortization": data.row.original.auto_book_amortization
          ? "Enabled"
          : "Disabled",
        "Days Until Maturity": data.row.original.days_until_maturity || "N/A",
        Units: data.row.original.cumm_units || "N/A",
        "WACC Rate":
          Number(data.row.original.effective_rate).toLocaleString() || "N/A",
        "Invested Amount":
          Number(data.row.original.invested_amount).toLocaleString() || "N/A",
      };

      return (
        <>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              gap: 1.5,
            }}
          >
            <ViewModal
              open={open}
              setOpen={setOpen}
              data={{ id: data.row.original.id }}
              modalData={modalData}
            />
            <Box
              onClick={handleView}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                gap: 0.6,
                color: colorTokens.mainColor[600],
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
        </>
      );
    },
  },
];

export const BondSalesSummary = () => {
  const theme = useTheme();
  const [errorbar, setErrorbar] = useState<boolean>(false);
  const [successbar, setSuccessbar] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const localEntries = useBondSalesStore((state) => state.localSaleEntries);
  const { removeEntry, clearEntries } = useBondSalesStore();
  const { mutate: SalesData, isPending: saleDataPending } =
    usePatchBondAndDebentureSalesData();

  const handleSubmitAll = () => {
    const tempData = {
      bond_entries: localEntries.map(({ ...entry }) => entry),
    };
    SalesData(tempData, {
      onSuccess: () => {
        clearEntries();
      },
      onError: (error) => {
        setErrorbar(true);
        if (axios.isAxiosError(error)) {
          let message =
            "An error occurred while Performing Selling Bond and Debenture.";
          if (error.response?.data?.bond_entries) {
            message =
              Array.isArray(error.response.data.bond_entries) &&
              error.response.data.bond_entries[0].details
                ? error.response.data.bond_entries[0].details[0]
                : error.response.data.bond_entries[0].txn_price
                ? `Sell Price : ${error.response.data.bond_entries[0].txn_price[0]}`
                : "Unexpected format in bond_entries details";
          } else if (error.response?.data?.cancellation_charge) {
            message =
              Array.isArray(error.response.data.cancellation_charge) &&
              error.response.data.cancellation_charge.length > 0
                ? error.response.data.cancellation_charge[0]
                : "Unexpected format in cancellation_charge";
          }

          setErrorMessage(message);
        } else {
          setErrorMessage("An unknown error occurred");
        }
      },
    });
  };

  if (localEntries.length === 0) return null;

  return (
    <>
      <SuccessBar
        snackbarOpen={successbar}
        setSnackbarOpen={setSuccessbar}
        message="Units Sell Entry added Successfully."
      />
      <ErrorBar
        snackbarOpen={errorbar}
        setSnackbarOpen={setErrorbar}
        message={errorMessage}
      />
      <Box
        sx={{
          mt: 4,
          p: 2,
          bgcolor: "background.paper",
          borderRadius: 1,
          width: { xs: "100%", lg: "130%" },
        }}
      >
        <Box sx={{ width: "50px", mt: 2, mb: 2 }}>
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            Added Bonds/Debentures
          </Typography>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <DefTableHead>
              <TableRow>
                <DefTableCell>Purchase Date</DefTableCell>
                <DefTableCell>Name</DefTableCell>
                <DefTableCell>Coupon Rate</DefTableCell>
                <DefTableCell>Sold Units</DefTableCell>
                <DefTableCell>Selling Price</DefTableCell>
                <DefTableCell>WACC Rate</DefTableCell>
                <DefTableCell>Invested Amount</DefTableCell>
                <DefTableCell>Maturity Date</DefTableCell>
                <DefTableCell>Days To Maturity</DefTableCell>
                <DefTableCell>Actions</DefTableCell>
              </TableRow>
            </DefTableHead>
            <DefTableBody>
              {localEntries.map((entry) => (
                <TableRow
                  key={entry.id}
                  sx={{
                    "&:nth-of-type(odd)": { backgroundColor: "#f5f5f5" },
                    "&:hover": { backgroundColor: "#e0e0e0" },
                  }}
                >
                  <DefTableCell>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 400,
                        width: "max-content",
                      }}
                    >
                      {entry.txn_date || "N/A"}
                    </Typography>
                  </DefTableCell>
                  <DefTableCell>
                    <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
                      {entry.bond_name || "N/A"}
                    </Typography>
                  </DefTableCell>
                  <DefTableCell>
                    <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
                      {entry.coupon_rate || "N/A"}
                    </Typography>
                  </DefTableCell>

                  <DefTableCell>
                    <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
                      {entry.txn_units || "N/A"}
                    </Typography>
                  </DefTableCell>

                  <DefTableCell>
                    <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
                      {entry.txn_price || "N/A"}
                    </Typography>
                  </DefTableCell>
                  <DefTableCell>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 400,
                        display: "flex",
                        justifyContent: "flex-end",
                        width: "65px",
                      }}
                    >
                      {Number(entry.effective_rate || "0").toLocaleString(
                        undefined,
                        {
                          minimumFractionDigits: 4,
                          maximumFractionDigits: 4,
                        }
                      )}
                    </Typography>
                  </DefTableCell>
                  <DefTableCell>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 400,
                        display: "flex",
                        justifyContent: "flex-end",
                        width: "95px",
                      }}
                    >
                      {Number(entry.invested_amount || "0").toLocaleString()}
                    </Typography>
                  </DefTableCell>
                  <DefTableCell>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 400,
                        width: "max-content",
                      }}
                    >
                      {entry.maturity_date || "N/A"}
                    </Typography>
                  </DefTableCell>
                  <DefTableCell>
                    <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
                      {entry.days_until_maturity || "-"}
                    </Typography>
                  </DefTableCell>
                  <DefTableCell>
                    <Box sx={{ display: "flex", gap: 1.5 }}>
                      <IconButton onClick={() => removeEntry(entry.id)}>
                        <RemoveCircleOutlineIcon
                          sx={{ color: theme.palette.secondary.main }}
                        />
                      </IconButton>
                    </Box>
                  </DefTableCell>
                </TableRow>
              ))}
            </DefTableBody>
          </Table>
        </TableContainer>

        <RoundedButton
          title1={` Complete Bond Sales  (${localEntries.length})`}
          onClick1={handleSubmitAll}
          loading={saleDataPending}
        />
      </Box>
    </>
  );
};

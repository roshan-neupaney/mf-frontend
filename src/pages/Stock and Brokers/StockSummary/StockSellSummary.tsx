import {
  Box,
  FormControl,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
  useTheme,
} from "@mui/material";
import { ColumnDef, PaginationState } from "@tanstack/react-table";
// import DropdownWithIcon from 'components/Button/DropDown'
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import React, { useCallback, useEffect, useState } from "react";
import { useStockSummary } from "services/Stock Transaction/StockSummaryService";
import TuneIcon from "@mui/icons-material/Tune";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { useGetBrokerListDate } from "services/Stock Transaction/StockTransactionService";
import SearchText from "components/Button/Search";
import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import DateField from "components/DateFilter/DateField";
import RoundedButton from "components/Button/Button";
import { Empty } from "antd";
import ExportButton from "components/Button/ExportButton";
import { useGlobalStore } from "store/GlobalStore";

type StockSellTableHeaders = {
  transaction_date: string;
  stock_code: string;
  broker_name: string;
  total_amount: number;
  units: string;
  sebon_charge: string;
  rate: string;
  capital_gain_tax: string;
  base_price: string;
  broker_charge: string;
  txn_type: string;
  dp_charge: string;
  commission_amount: string;
  broker_code: string;
};

const schema = yup
  .object()
  .shape({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
  })
  .required();

const StockSellSummary = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit } = useForm({
    resolver: yupResolver<any>(schema),
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchData, setSearchData] = useState<string>("");
  const [broker, setBroker] = useState<string>("Select Broker");
  const [brokerCodeDropdown, setBrokerCodeDropdown] = useState<any[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchDate, setSearchDate] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: brokerData } = useGetBrokerListDate();

  const {
    data: StockPurchaseSummaryData,
    isSuccess: StockPurchaseSummarySuccess,
  } = useStockSummary(
    searchDate.from_date ? searchDate.from_date : FYStartDate,
    searchDate.to_date,
    pagination.pageIndex + 1,
    broker === "Select Broker" ? "" : broker,
    "sell",
    pageSize,
    searchData
  );

  const totalPage = Math.ceil(
    StockPurchaseSummaryData?.responseData?.count / pageSize
  );

  const handleChangeBrokerCode = (e: SelectChangeEvent<typeof broker>) => {
    setBroker(e.target.value);
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  const handleLoad = (data) => {
    setSearchDate({
      from_date: DateFormatter.format(data.startDate),
      to_date: DateFormatter.format(data.endDate),
    });
    pagination.pageIndex = 0;
  };

  const handleReset = () => {
    //  setBroker("");
    setSearchData("");
    setPagination({ pageIndex: 0, pageSize: 10 });
    setSearchDate({
      from_date: "",
      to_date: "",
    });
    setBroker("Select Broker");
  };

  useEffect(() => {
    if (brokerData?.responseData) {
      const formattedOptions = brokerData.responseData.map((broker) => ({
        label: `${broker.broker_name} (${broker.broker_code})`,
        value: broker.broker_code,
      }));
      setBrokerCodeDropdown(formattedOptions || []);
    }
  }, [brokerData]);

  const debouncedSetSearch = useCallback(
    debounce((value) => {
      setSearchData(value);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    []
  );

  useEffect(() => {
    if (StockPurchaseSummarySuccess) {
      setNext(StockPurchaseSummaryData?.responseData?.next === null);
      setPrev(StockPurchaseSummaryData?.responseData?.previous === null);
    }
  }, [StockPurchaseSummarySuccess, StockPurchaseSummaryData]);

  const StockPurchaseTableHeaders: ColumnDef<StockSellTableHeaders>[] = [
    {
      header: "Transaction Date",
      accessorKey: "transaction_date",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original.transaction_date.split("T")[0]}
          </Typography>
        );
      },
      footer: () => {
        return (
          <Typography sx={{ fontSize: "16px", fontWeight: 500 }}>
            Total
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
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data.row.original?.txn_type}
          </Typography>
        );
      },
    },
    {
      header: "Symbol",
      accessorKey: "stock_code",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original?.stock_code}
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
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original?.broker_code}
          </Typography>
        );
      },
    },
    {
      header: "Broker Name",
      accessorKey: "broker_name",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original?.broker_name}
          </Typography>
        );
      },
    },
    {
      header: "Units",
      accessorKey: "units",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original?.units}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalUnits = table.options.data.reduce(
          (acc, val) => Number(acc) + Number(val.units),
          0
        );
        return (
          <Typography
            textAlign="left"
            sx={{
              fontWeight: 500,
            }}
          >
            {totalUnits}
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
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {data.row.original?.rate}
          </Typography>
        );
      },
    },
    {
      header: "Base Price",
      accessorKey: "base_price",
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
            {Number(data.row.original?.base_price)?.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalBasePrice = table.options.data.reduce(
          (acc, val) => acc + Number(val.base_price),
          0
        );
        return (
          <Typography
            textAlign="left"
            sx={{
              fontWeight: 500,
            }}
          >
            {totalBasePrice.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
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
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "left",
              textTransform: "capitalize",
            }}
          >
            {Number(data.row.original?.commission_amount).toLocaleString(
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
      header: "SEBON Charge",
      accessorKey: "sebon_charge",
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
            {Number(data.row.original?.sebon_charge).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
    },
    {
      header: "CGT",
      accessorKey: "capital_gain_tax",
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
            {Number(data.row.original?.capital_gain_tax).toLocaleString(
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
      header: "DP Charge",
      accessorKey: "dp_charge",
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
            {Number(data.row.original?.dp_charge).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
    },
    {
      header: "Total Amount",
      accessorKey: "total_amount",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textAlign: "center",
              width: "130px",
            }}
          >
            {data.row.original?.total_amount.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
      footer: ({ table }) => {
        const totalQuantity = table.options.data.reduce(
          (acc, val) => acc + val.total_amount,
          0
        );
        return (
          <Typography
            textAlign="center"
            sx={{
              width: "130px",
              fontWeight: 500,
            }}
          >
            {totalQuantity.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
    },
  ];
  return (
    <>
      <Box sx={{ mt: 3 }}>
        <HeaderDesc title="Stock Sell Summary List" />
      </Box>
      <Box
        component="form"
        onSubmit={handleSubmit(handleLoad)}
        sx={{
          width: "100%",
          display: "flex",
          gap: 3,
          marginTop: 2,
          alignItems: "end",
        }}
      >
        <Box sx={{}}>
          <DateField
            control={control}
            dateLabel1="Date (From)"
            dateLabel2="Date (To)"
          />
        </Box>
        <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
        }}
      >
        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          <SearchText
            title="Stock Symbol"
            onChange={(e) => debouncedSetSearch(e.target.value)}
          />

          <FormControl
            size="small"
            sx={{ margin: 0, padding: 0, maxHeight: "40px" }}
          >
            <Select
              autoWidth
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: "250px",
                    maxWidth: "auto",
                    overflowY: "auto",
                  },
                },
              }}
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={broker}
              onChange={handleChangeBrokerCode}
              size="small"
              IconComponent={() => null}
              renderValue={(selected) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <TuneIcon sx={{ color: "#616161", cursor: "pointer" }} />
                  {selected}
                  <ArrowDropDownIcon
                    sx={{ color: "#616161", cursor: "pointer" }}
                  />
                </Box>
              )}
              variant="outlined"
              sx={{
                mt: 1,
                borderBlockColor: "white",
                borderRadius: "24px",
                backgroundColor: theme.palette.primary.light,
                "& .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
                "& .MuiOutlinedInput-input": {
                  ml: "6px",
                },
              }}
            >
              {brokerCodeDropdown.map((option) => (
                <MenuItem
                  sx={{ maxHeight: "40px" }}
                  key={option.value}
                  value={option.value}
                >
                  {option.value === " " ? "Select Broker" : option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <ExportButton
          baseURL={`/accounting/api/v1/stock_transactions/all-stock-purchase/?from_date=${
            searchDate.from_date
          }&to_date=${searchDate.to_date}&page=${
            pagination.pageIndex + 1
          }&broker_code=${
            broker === "Select Broker" ? "" : broker
          }&txn_type=sell&per_page=${pageSize}&search=${searchData}`}
          filename="Stock Sell Summary List.csv"
        />
      </Box>

      <Box
        sx={{
          mt: 2,
        }}
      >
        {StockPurchaseSummaryData?.responseData?.results.length > 0 ? (
          <ReceiptTable
            columns={StockPurchaseTableHeaders}
            data={StockPurchaseSummaryData?.responseData?.results || []}
            pagination={pagination}
            setPagination={setPagination}
            next={next}
            prev={prev}
            setPageSize={setPageSize}
            pageCount={totalPage}
            isFooter={true}
          />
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
    </>
  );
};

export default StockSellSummary;

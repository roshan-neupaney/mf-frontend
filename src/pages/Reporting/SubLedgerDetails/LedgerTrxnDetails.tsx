import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { PaginationState } from "@tanstack/react-table";
import {
  Autocomplete,
  Box,
  FormControl,
  TextField,
  useTheme,
  Typography,
} from "@mui/material";
import DateFormatter from "utils/DateFormatter";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import { ReactTable } from "components/Table/ReactTable";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import { LedgerTransactionHeaders } from "constants/Reporting/LedgerTransactionHeader";
import {
  useGetLedgerList,
  useGetLedgerTransactionDetails,
} from "services/Reporting/SubLedgerDetails/SubLedgerDetailsServices";
import ExportButtonWithOptions from "components/Button/ExportButtonWithOption";
import { useGlobalStore } from "store/GlobalStore";

export default function SubLedgerTransactionDetails() {
  const theme = useTheme();
  const BASE_URL = import.meta.env.VITE_BASE_URL;
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const location = useLocation();
  const ledgerCode = location.pathname.split("/")[2];

  const [ledgerHead, setLedgerHead] = useState([]);
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selectedLedger, setSelectedLedger] = useState<string>("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const { data: subLedgerList } = useGetLedgerList();
  const { data: ledgerTransactionDetails } = useGetLedgerTransactionDetails(
    selectedLedger ? selectedLedger : ledgerCode,
    pagination.pageIndex + 1,
    pageSize,
    searchData.from_date ? searchData.from_date : FYStartDate,
    searchData.to_date
  );

  const totalPageCount = Math.ceil(
    (ledgerTransactionDetails?.meta?.count ?? 0) / pageSize
  );

  const handleLoad = (data) => {
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      setSearchData({
        from_date: formattedFromDate,
        to_date: formattedToDate,
      });

      setPagination({ pageIndex: 0, pageSize: 10 });
    }
  };

  useEffect(() => {
    const ledgerList =
      subLedgerList &&
      subLedgerList?.responseData?.map((item: any) => ({
        ledger_head: item.ledger_head,
        ledger_code: item.ledger_code,
      }));

    setLedgerHead(ledgerList);
  }, [subLedgerList]);

  useEffect(() => {
    searchData.to_date = "";
    searchData.from_date = "";
  }, [selectedLedger]);

  useEffect(() => {
    if (ledgerTransactionDetails?.meta?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (ledgerTransactionDetails?.meta?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [ledgerTransactionDetails]);

  const selectedLedgerHeadList = subLedgerList?.responseData?.find((item) =>
    selectedLedger
      ? item.ledger_code === selectedLedger
      : item.ledger_code === ledgerCode
  );

  const selectedLedgerHead = selectedLedgerHeadList
    ? `${selectedLedgerHeadList.ledger_head}
    (${selectedLedgerHeadList.ledger_code})
    `
    : null;

  return (
    <React.Fragment>
      <Box
        sx={{
          mt: 2,
        }}
      >
        <HeaderDesc title="List of Ledger Head Transaction" />

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: "end",
            gap: 5,
          }}
        >
          <FormControl
            sx={{
              width: "400px",
              mt: 2.5,
            }}
          >
            <Autocomplete
              options={ledgerHead ?? []}
              getOptionLabel={(option) => option.ledger_head}
              onChange={(event, newValue) =>
                setSelectedLedger(newValue?.ledger_code)
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Ledger Head"
                  variant="outlined"
                  size="small"
                />
              )}
            />
          </FormControl>

          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "end",
              gap: 1,
            }}
            onSubmit={handleSubmit(handleLoad)}
            component="form"
          >
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
              maxDateValue={dayjs()}
            />
            <RoundedButton title1="Load" />
          </Box>
          <Box>
            <ExportButtonWithOptions
              baseURL={`${BASE_URL}/accounting/api/v1/reporting/ledger-transactions/?ledger_code=${
                selectedLedgerHeadList?.ledger_code
              }&page=${pagination.pageIndex + 1}&per_page=${
                pagination.pageSize
              }&from_date=${searchData.from_date}&to_date=${
                searchData.to_date
              }`}
              moduleName="Ledger_Transactions"
              filesType={[
                { label: "CSV", value: "csv" },
                { label: "PDF", value: "pdf" },
              ]}
            />
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Typography
            sx={{
              mt: 4,
              fontSize: "16px",
              fontWeight: 600,
              color: theme.palette.secondary.main,
            }}
          >
            {selectedLedgerHead}
          </Typography>
          <Box>
            <Typography
              sx={{
                mt: 4,
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              Closing Balance
            </Typography>
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: 600,
                color: theme.palette.primary.main,
              }}
            >
              {`NPR ${
                ledgerTransactionDetails?.responseData[0]?.closing_balance.toLocaleString(
                  undefined,
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                ) ?? "0.00"
              }`}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ }}>
          <ReactTable
            columns={LedgerTransactionHeaders}
            data={ledgerTransactionDetails?.responseData[0]?.txn_data ?? []}
            next={next}
            prev={prev}
            pagination={pagination}
            setPagination={setPagination}
            pageCount={totalPageCount}
            pageSize={pageSize}
            setPageSize={setPageSize}
          />
        </Box>
      </Box>
    </React.Fragment>
  );
}

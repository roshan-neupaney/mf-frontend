import React, { useEffect, useState } from "react";
import { Empty } from "antd";
import { Link } from "react-router-dom";
// import { useForm } from "react-hook-form";
import { ColumnDef, PaginationState } from "@tanstack/react-table";

import {
  Autocomplete,
  Box,
  FormControl,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";

import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import { useGetLedgerHeadList } from "services/LedgerHeadServices";
import { useGetLedgerList } from "services/Reporting/SubLedgerDetails/SubLedgerDetailsServices";
import ExportButton from "components/Button/ExportButton";

const LedgerDetailsIndex = () => {
  const theme = useTheme();
  // const { reset } = useForm({});

  const [tableData, setTableData] = useState([]);
  const [ledgerList, setLedgerList] = useState([]);
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [selectedLedger, setSelectedLedger] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const {
    data: ledgerHeadListData,
    isSuccess: ledgerHeadListSuccess,
    // refetch,
  } = useGetLedgerHeadList(pagination.pageIndex + 1, pageSize, selectedLedger);

  const { data: ledgerListData } = useGetLedgerList();

  const totalPageCount = Math.ceil(
    ledgerHeadListData?.responseData.count / pageSize
  );

  useEffect(() => {
    const ledgerList = ledgerListData?.responseData?.map((item) => ({
      ledger_head: item.ledger_head,
      ledger_code: item.ledger_code,
    }));
    setLedgerList(ledgerList);
  }, [ledgerListData]);

  useEffect(() => {
    if (ledgerHeadListSuccess) {
      const tempData = ledgerHeadListData?.responseData?.results?.map(
        (item, index) => ({
          sn: index + 1,
          txnDate: item.ledger_opening_date,
          accType: item.account_type_label,
          accHead: item.account_head_label,
          ledgerHead: item.ledger_head,
          ledgerDesc: item.ledger_description,
          ledger_code: item.ledger_code,
          balance: item.current_balance,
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

  interface LedgerEntriesTableData {
    sn: number;
    txnDate: string;
    accType: string;
    ledger_code: string;
    accHead: string;
    ledgerHead: string;
    ledgerDesc: string;
    balance: number;
  }

  const ledgerListHeaders: ColumnDef<LedgerEntriesTableData>[] = [
    {
      header: "S. No",
      accessorKey: "sn",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.sn}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Transaction Date",
      accessorKey: "txnDate",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.txnDate.split("T")[0]}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Account Label",
      accessorKey: "accType",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.accType}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Ledger Code",
      accessorKey: "ledger_code",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.ledger_code}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Account Head",
      accessorKey: "accHead",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: "400px" }}>
            {" "}
            {data.row.original.accHead}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Ledger Head",
      accessorKey: "ledgerHead",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
          >
            <Link
              to={`/ledger/${data.row.original.ledger_code}/transaction`}
              style={{
                fontSize: 14,
                fontWeight: 400,
                color: "#2f84d3",
                textDecoration: "none",
              }}
            >
              {data.row.original.ledgerHead}
            </Link>
          </Typography>
        );
      },
    },
    {
      header: "Current Balance",
      accessorKey: "balance",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "right", width: "90px" }}
          >
            {" "}
            {data.row.original.balance.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{" "}
          </Typography>
        );
      },
    },
  ];

  const handleReset = () => {
    setSelectedLedger("");
    setPagination({ pageIndex: 0, pageSize: 10 });
    // refetch();
  };

  return (
    <Box>
      <Box sx={{ my: 3 }}>
        <HeaderDesc title="Ledger Entries" />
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
            options={ledgerList ?? []}
            getOptionLabel={(option) => option.ledger_head}
            onChange={(event, newValue) => {
              setSelectedLedger(newValue?.ledger_code || "")
              setPagination({ pageIndex: 0, pageSize: 10 })
            }}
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
         <ExportButton
            baseURL={`/accounting/api/v1/accounting/ledger_heads/?page=${pagination.pageIndex + 1}&per_page=${pageSize}&ledger_code=${selectedLedger}`}
            filename="Ledger Entries.csv"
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

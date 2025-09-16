import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { Empty } from "antd";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";

import { Visibility } from "@mui/icons-material";
import { Box, Typography, useTheme } from "@mui/material";

import DateFormatter from "utils/DateFormatter";
import { useGlobalStore } from "store/GlobalStore";
import RoundedButton from "components/Button/Button";
import TableModal from "components/Modal/TableModal";
import DateField from "components/DateFilter/DateField";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";

import {
  useGetJournalDetails,
  useGetJournalEntriesList,
} from "services/Journal Entries/journalEntriesListServices";
import JournalExportButtonWithOptions from "components/Button/JournalExportButton";

const schema = yup.object().shape({
  startDate: yup.object().required(),
  endDate: yup.object().required(),
});

const ViewJournalEntries = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const { control, handleSubmit } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const BASEURL = import.meta.env.VITE_BASE_URL;
  const [tableData, setTableData] = useState([]);
  const [modalData, setModalData] = useState([]);
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [entryId, setEntryId] = useState<number | null>(null);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const {
    data: entryListData,
    isSuccess: entryListSuccess,
    refetch: entryListRefetch,
  } = useGetJournalEntriesList(
    searchData.from_date
      ? searchData?.from_date
      : FYStartDate
      ? FYStartDate
      : "",
    pagination.pageIndex + 1,
    searchData.to_date,
    pageSize
  );

  const {
    data: entryDetailData,
    isSuccess: entryDetailSuccess,
    refetch: entryDetailRefetch,
  } = useGetJournalDetails(entryId);

  const totalPages = Math.ceil(entryListData?.responseData?.count / pageSize);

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
    if (entryListData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (entryListData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [entryListData, entryListSuccess]);

  useEffect(() => {
    if (entryListSuccess) {
      const tempData = entryListData?.responseData?.results?.map((item) => ({
        entryNo: item.id,
        transactionDate: item.transaction_date,
        transaction_number: item.transaction_number,
        transactionTime: item.transaction_date,
        entryBy: item.entered_by,
        approvedBy: item.authorized_by,
        drAmt: item.dr_total.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,"),
        crAmt: item.cr_total.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, "$&,"),

        description:
          item.narration !== null && item.narration !== ""
            ? item.narration
            : item.entries.map((entry) => entry.description).slice(-1),
      }));

      setTableData(tempData);
    }
  }, [entryDetailData, entryListSuccess, entryListData]);

  const handleEntry = async (id: number) => {
    setEntryId(id);
    setModalOpen(true);
  };

  useEffect(() => {
    entryDetailRefetch();
    if (entryDetailSuccess) {
      const tempData = entryDetailData?.responseData?.entries?.map(
        (item, index) => ({
          sn: index + 1,
          ledgerHead: item.sub_ledger_head,
          drAmt: item.dr !== null ? item.dr : "",
          crAmt: item.cr !== null ? item.cr : "",
          desc: item.description,
        })
      );

      setModalData(tempData);
    }
  }, [entryId, entryDetailData, entryDetailSuccess, entryDetailRefetch]);

  const handleModalClose = () => {
    setModalOpen(false);
    setModalData([]);
    setEntryId(null);
  };

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
    entryListRefetch();
  };

  const JournalEntriesTableHeaders = [
    {
      header: "S.N.",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data.row.index + 1}
          </Typography>
        );
      },
    },
    {
      header: "Transaction Date",
      accessorKey: "transactionDate",
      cell: (data) => {
        const transactionDate = new Date(data.row.original.transactionTime);
        const nepaliTime = transactionDate.toLocaleTimeString("en-US");
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, width: "max-content" }}
          >
            {" "}
            {data.row.original.transactionDate.split("T")[0]} - {nepaliTime}
          </Typography>
        );
      },
    },
    {
      header: "Description",
      accessorKey: "description",
      cell: (data) => {
        return (
          <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
            {data.row.original.description}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Trxn No.",
      accessorKey: "transaction_number",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              width: "70px",
            }}
          >
            {" "}
            {data.row.original?.transaction_number ?? "-"}
          </Typography>
        );
      },
    },

    {
      header: "Dr Amount",
      accessorKey: "drAmt",
      cell: (data) => {
        return (
          <Typography
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              width: "60px",
              fontSize: "14px",
              fontWeight: 400,
              mr: 8,
            }}
          >
            {" "}
            {data.row.original.drAmt}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Cr Amount",
      accessorKey: "crAmt",
      cell: (data) => {
        return (
          <Typography
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              width: "60px",
              fontSize: "14px",
              fontWeight: 400,
              mr: 2,
            }}
          >
            {" "}
            {data.row.original.crAmt}{" "}
          </Typography>
        );
      },
    },
    {
      header: "Entered By",
      accessorKey: "entryBy",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textTransform: "capitalize",
            }}
          >
            {" "}
            {data.row.original.entryBy ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Approved By",
      accessorKey: "approvedBy",
      cell: (data) => {
        return (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              textTransform: "capitalize",
            }}
          >
            {" "}
            {data.row.original.approvedBy ?? "-"}
          </Typography>
        );
      },
    },
    {
      header: "Action",
      accessorKey: "action",
      cell: (data) => {
        return (
          <Box
            onClick={() => handleEntry(data.row.original.entryNo)}
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 0.5,
              textAlign: "center",
              color: theme.palette.primary[600],
              "&:hover": {
                textDecoration: "underline",
                cursor: "pointer",
              },
            }}
          >
            <Visibility sx={{ fontSize: "14px", fontWeight: 600 }} />
            <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
              View
            </Typography>
          </Box>
        );
      },
    },
  ];

  return (
    <React.Fragment>
      <TableModal
        open={modalOpen}
        handleClose={handleModalClose}
        data={modalData}
        id={entryId}
        isExport={true}
        txn_number={
          modalData[0]?.transaction_number ??
          entryDetailData?.responseData?.transaction_number
        }
        cheque_number={
          modalData[0]?.cheque_number ??
          entryDetailData?.responseData?.cheque_number
        }
        narration={
          modalData[0]?.narration ?? entryDetailData?.responseData?.narration
        }
        filePath={
          modalData[0]?.file_path ?? entryDetailData?.responseData?.file
        }
      />
      <Box sx={{ mt: 2 }}>
        <HeaderDesc title="Journal Entries" />
      </Box>

      <Box
        sx={{ mt: 2, display: "flex", gap: 1, alignItems: "end" }}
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
      {entryListData?.responseData?.results?.length > 0 ? (
        <Box
          sx={{
            my: 2,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            {/* <ExportButton
              baseURL={`${BASEURL}/accounting/api/v1/accounting/journals/formatted/export/?from_date=${searchData.from_date}&to_date=${searchData.to_date}&per_page=${pageSize}&export_format=pdf`}
            /> */}

            <JournalExportButtonWithOptions
              baseURLs={{
                csv: `${BASEURL}/accounting/api/v1/accounting/journals/formatted/?from_date=${
                  searchData.from_date
                }&page=${pagination.pageIndex + 1}&to_date=${
                  searchData.to_date
                }&per_page=${pageSize}&export=csv`,
                PDF: `${BASEURL}/accounting/api/v1/accounting/journals/formatted/?from_date=${
                  searchData.from_date
                }&page=${pagination.pageIndex + 1}&to_date=${
                  searchData.to_date
                }&per_page=${pageSize}&export=pdf`,
                pdf: `${BASEURL}/accounting/api/v1/accounting/journals/formatted/export/?from_date=${searchData.from_date}&to_date=${searchData.to_date}&per_page=${pageSize}&export_format=pdf`,
              }}
              moduleName="Journal Entries"
              filesType={[
                { label: "Summary View(.csv)", value: "csv" },
                { label: "Summary View(.pdf)", value: "PDF" },
                { label: "Detail View(.pdf)", value: "pdf" },
              ]}
            />
          </Box>
          <ReceiptTable
            data={tableData ?? []}
            columns={JournalEntriesTableHeaders}
            pagination={pagination}
            setPagination={setPagination}
            next={next}
            prev={prev}
            pageCount={totalPages}
            setPageSize={setPageSize}
          />
        </Box>
      ) : (
        <Box sx={{ width: "100%", mt: 4 }}>
          <ReceiptTable columns={JournalEntriesTableHeaders} data={[]} />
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
                color: theme.palette.primary[700],
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reset Filters
            </Typography>
          </Box>
        </Box>
      )}
    </React.Fragment>
  );
};

export default ViewJournalEntries;

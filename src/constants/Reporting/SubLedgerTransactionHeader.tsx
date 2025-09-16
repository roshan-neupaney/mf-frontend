/* eslint-disable react-hooks/rules-of-hooks */
import { Typography, Button } from "@mui/material";
import { ColumnDef } from "@tanstack/react-table";
import TableModal from "components/Modal/TableModal";
import { useEffect, useState } from "react";
import { useGetJournalDetails } from "services/Journal Entries/journalEntriesListServices";

type SubLedgerTable = {
  sn: number;
  description: string;
  amount: number;
  transaction_date: string;
  entry_type: string;
  balance: number;
  total_debit_amount: number;
  total_credit_amount: number;
  transaction_id: number;
  journal_id: number;
};

export const SubLedgerTransactionHeaders: ColumnDef<SubLedgerTable>[] = [
  {
    header: "SN",
    accessorKey: "sn",
    cell: (data) => {
      return (
        <Typography
          sx={{ fontSize: "14px", fontWeight: 400, textAlign: "center" }}
        >
          {data.row.original?.sn}
        </Typography>
      );
    },
  },
  {
    header: "Date",
    accessorKey: "transaction_date",
    cell: (data) => {
      return (
        <Typography
          textAlign="start"
          sx={{ fontSize: "14px", fontWeight: 400, minWidth: "65px" }}
        >
          {data.row.original?.transaction_date.split("T")[0] || ""}
        </Typography>
      );
    },
  },
  {
    header: "Particulars",
    accessorKey: "description",
    cell: (data) => {
      return (
        <Typography
          sx={{
            fontSize: "14px",
            textTransform: "capitalize",
            fontWeight:
              data.row.original?.description === "opening balance" ||
              data.row.original?.description === "closing balance" ||
              data.row.original?.description === "Total amount"
                ? 600
                : 400,
            textAlign: "start",
          }}
        >
          {data.row.original?.description === "Total amount"
            ? "Total"
            : data.row.original?.description || "N/A"}
        </Typography>
      );
    },
  },
  {
    header: "Trxn Number",
    accessorKey: "transaction_id",
    cell: (data) => {
      const [modalOpen, setModalOpen] = useState<boolean>(false);
      const [transactionID, setTransactionID] = useState<number>();
      const [modalData, setModalData] = useState([]);

      const { data: journalDetailData, isSuccess } =
        useGetJournalDetails(transactionID);

      useEffect(() => {
        if (isSuccess) {
          const tempData = journalDetailData?.responseData?.entries?.map(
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
      }, [transactionID, journalDetailData, isSuccess]);

      const handleModalClose = () => {
        setModalOpen(false);
        setTransactionID(null);
      };

      return (
        <>
          {data.row.original?.transaction_id && (
            <Button
              sx={{ fontSize: "14px", fontWeight: 400, textAlign: "center" }}
              onClick={() => {
                setModalOpen(true);
                setTransactionID(data.row.original?.journal_id);
              }}
            >
              {data.row.original?.transaction_id}
            </Button>
          )}

          <TableModal
            open={modalOpen}
            handleClose={handleModalClose}
            data={modalData}
            id={transactionID}
            isExport={true}
            txn_number={journalDetailData?.responseData?.transaction_number}
            cheque_number={journalDetailData?.responseData?.cheque_number}
            narration={journalDetailData?.responseData?.narration}
            filePath={journalDetailData?.responseData?.file}
          />
        </>
      );
    },
  },
  {
    header: "Debit (NPR)",
    accessorKey: "debit_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            textAlign: "right",
            fontSize: "14px",
            fontWeight:
              data.row.original?.description === "opening balance" ||
              data.row.original?.description === "closing balance" ||
              data.row.original?.description === "Total amount"
                ? 600
                : 400,
          }}
        >
          {data.row.original?.entry_type === "Debit"
            ? data.row.original?.amount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }) ?? "-"
            : data.row.original?.entry_type === null
            ? data.row.original?.total_debit_amount?.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }) ?? "-"
            : " "}
        </Typography>
      );
    },
  },
  {
    header: "Credit (NPR)",
    accessorKey: "credit_amount",
    cell: (data) => {
      //   function formatWithoutRounding(amount) {
      //     const truncatedAmount = Math.floor(amount * 100) / 100;
      //     return truncatedAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2});
      // }
      return (
        <Typography
          sx={{
            fontSize: "14px",
            textAlign: "right",
            fontWeight:
              data.row.original?.description === "opening balance" ||
              data.row.original?.description === "closing balance" ||
              data.row.original?.description === "Total amount"
                ? 600
                : 400,
          }}
        >
          {data.row.original?.entry_type === "Credit"
            ? // ? formatWithoutRounding(data.row.original?.amount) ?? "-"
              data.row.original?.amount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }) ?? "-"
            : data.row.original?.entry_type === null
            ? data.row.original?.total_credit_amount?.toLocaleString(
                undefined,
                { minimumFractionDigits: 2, maximumFractionDigits: 2 }
              ) ?? "-"
            : " "}
        </Typography>
      );
    },
  },
  {
    header: "Balance (NPR)",
    accessorKey: "total_amount",
    cell: (data) => {
      return (
        <Typography
          sx={{
            textAlign: "right",
            width: "100px",
            fontSize: "14px",
            fontWeight:
              data.row.original?.description === "opening balance" ||
              data.row.original?.description === "closing balance" ||
              data.row.original?.description === "Total amount"
                ? 600
                : 400,
          }}
        >
          {data.row.original?.balance.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }) ?? "-"}
        </Typography>
      );
    },
  },
];

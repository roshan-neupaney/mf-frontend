import React, { useState } from "react";
import dayjs from "dayjs";

import {
  Box,
  TextField,
  Typography,
  useTheme,
  Button,
  Autocomplete,
  TableContainer,
  Table,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import { CalendarMonth } from "@mui/icons-material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider, MobileDatePicker } from "@mui/x-date-pickers";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";

import {
  DefTableBody,
  DefTableCell,
  DefTableHead,
} from "components/Table/TanstackTable";
import { useGlobalStore } from "store/GlobalStore";
import { Transaction } from "./BondDebentureEntry";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { transactionOptions } from "constants/Stock Data/StockData";
import { DateFormatterDays } from "utils/DaysDateFormatter";

const TransactionEntryModal = ({
  localEntries,
  setLocalEntries,
  brokerOptions,
  selectedTransaction,
  setSelectedTransaction,
  bondOptions,
  showTransactions,
}) => {
  const theme = useTheme();
  const daycloseNAVDate = useGlobalStore((state) => state.dayCloseDate);
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const MinDaycloseDate =
    dayjs(daycloseNAVDate) === dayjs()
      ? daycloseNAVDate
      : DateFormatterDays.format(daycloseNAVDate);

  const [openEditDialog, setOpenEditDialog] = useState<boolean>(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState<boolean>(false);
  const [editTransaction, setEditTransaction] = useState<Transaction | null>(
    null
  );

  const handleEdit = (item) => {
    setSelectedTransaction({ ...item, original: item });
    setEditTransaction(item);
    setOpenEditDialog(true);
  };

  const handleDelete = (item) => {
    setSelectedTransaction(item);
    setOpenDeleteDialog(true);
  };

  const handleEditSave = () => {
    if (selectedTransaction) {
      const updatedTransaction = {
        ...selectedTransaction,
        txn_units: Number(selectedTransaction.txn_units),
        txn_price: selectedTransaction.txn_price,
      };
      setLocalEntries((prevTransactions) =>
        prevTransactions.map((transaction) =>
          transaction === selectedTransaction.original
            ? updatedTransaction
            : transaction
        )
      );
      setSelectedTransaction(null);
      setOpenEditDialog(false);
    }
  };

  const handleDeleteConfirm = () => {
    if (selectedTransaction) {
      setLocalEntries(
        localEntries.filter(
          (transaction) => transaction !== selectedTransaction
        )
      );
      setSelectedTransaction(null);
      setOpenDeleteDialog(false);
    }
  };

  return (
    <React.Fragment>
      {localEntries.length > 0 && (
        <Box sx={{ mb: 2 }}>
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
              Transaction Entries
            </Typography>
          </Box>

          <TableContainer>
            <Table>
              <DefTableHead>
                <TableRow>
                  <DefTableCell>Name</DefTableCell>
                  <DefTableCell>Transaction Date</DefTableCell>
                  <DefTableCell>Transaction Type</DefTableCell>
                  <DefTableCell>Broker</DefTableCell>
                  <DefTableCell>Units</DefTableCell>
                  <DefTableCell>Rate</DefTableCell>
                  <DefTableCell>Amount</DefTableCell>
                  <DefTableCell>Action</DefTableCell>
                </TableRow>
              </DefTableHead>
              <DefTableBody>
                {localEntries.map((entry) => (
                  <TableRow
                    key={entry.id}
                    sx={{
                      "&:nth-of-type(odd)": {
                        backgroundColor: "#f5f5f5",
                      },
                      "&:hover": { backgroundColor: "#e0e0e0" },
                    }}
                  >
                    <DefTableCell>{entry.bond_name}</DefTableCell>
                    <DefTableCell>
                      {dayjs(entry.txn_date).format("YYYY-MM-DD")}
                    </DefTableCell>
                    <DefTableCell
                      sx={{
                        textTransform: "capitalize",
                        color:
                          entry.transaction_method === "purchase"
                            ? "#008000"
                            : "#D32F2F",
                      }}
                    >
                      {entry.transaction_method || "-"}
                    </DefTableCell>
                    <DefTableCell>
                      {
                        brokerOptions.find(
                          (option) => option.broker_id === entry.broker
                        )?.broker_name
                      }
                    </DefTableCell>
                    <DefTableCell>{entry.txn_units}</DefTableCell>
                    <DefTableCell>
                      {Number(entry.txn_price).toLocaleString()}
                    </DefTableCell>
                    <DefTableCell>
                      {(
                        Number(entry.txn_units) * Number(entry.txn_price)
                      ).toLocaleString() || "-"}
                    </DefTableCell>

                    <DefTableCell>
                      <IconButton onClick={() => handleDelete(entry)}>
                        {openDeleteDialog && selectedTransaction === entry ? (
                          <CloseIcon
                            fontSize="small"
                            sx={{
                              color: theme.palette.secondary.main,
                            }}
                          />
                        ) : (
                          <RemoveCircleOutlineIcon
                            fontSize="small"
                            color="error"
                          />
                        )}
                      </IconButton>
                      <IconButton onClick={() => handleEdit(entry)}>
                        {openEditDialog && editTransaction === entry ? (
                          <CloseIcon
                            fontSize="small"
                            sx={{
                              color: theme.palette.secondary.main,
                            }}
                          />
                        ) : (
                          <EditIcon fontSize="small" />
                        )}
                      </IconButton>
                    </DefTableCell>
                  </TableRow>
                ))}
              </DefTableBody>
            </Table>
          </TableContainer>

          {showTransactions && (
            <>
              <Box>
                <Dialog
                  open={openEditDialog}
                  onClose={() => setOpenEditDialog(false)}
                >
                  <DialogTitle>Edit Transaction</DialogTitle>
                  <DialogContent>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "1rem",
                      }}
                    >
                      <Box sx={{ flex: "calc(50% - 1rem)" }}>
                        <TypographyLabel title="Bond Symbol" />
                        <Autocomplete
                          size="small"
                          options={bondOptions}
                          disabled
                          value={selectedTransaction?.symbol || ""}
                          onChange={(event, value) =>
                            setSelectedTransaction((prev) =>
                              prev ? { ...prev, symbol: value || "" } : null
                            )
                          }
                          renderInput={(params) => <TextField {...params} />}
                        />
                      </Box>

                      <Box sx={{ flex: "calc(50% - 1rem)" }}>
                        <TypographyLabel title="Transaction Date" />
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                          <MobileDatePicker
                            maxDate={dayjs()}
                            minDate={dayjs(
                              daycloseNAVDate ? MinDaycloseDate : allotmentDate
                            )}
                            value={dayjs(selectedTransaction?.txn_date)}
                            onChange={(value) =>
                              setSelectedTransaction((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      txn_date:
                                        dayjs(value).format("YYYY-MM-DD"),
                                    }
                                  : null
                              )
                            }
                            format="YYYY-MM-DD"
                            slotProps={{
                              textField: {
                                size: "small",
                                placeholder: "YYYY-MM-DD",
                                InputProps: {
                                  endAdornment: (
                                    <InputAdornment position="end">
                                      <CalendarMonth />
                                    </InputAdornment>
                                  ),
                                },
                              },
                            }}
                            sx={{
                              width: "100%",
                              "& .MuiSvgIcon-root": {
                                width: "18px",
                                height: "18px",
                              },
                            }}
                          />
                        </LocalizationProvider>
                      </Box>

                      <Box sx={{ flex: "calc(50% - 1rem)" }}>
                        <TypographyLabel title="Transaction Type" />
                        <Autocomplete
                          size="small"
                          options={transactionOptions}
                          getOptionLabel={(option) =>
                            typeof option === "string"
                              ? option.charAt(0).toUpperCase() + option.slice(1)
                              : ""
                          }
                          value={selectedTransaction?.transaction_method || ""}
                          sx={{
                            "& .MuiOutlinedInput-notchedOutline": {
                              borderColor:
                                selectedTransaction?.transaction_method ===
                                "purchase"
                                  ? "green"
                                  : theme.palette.error.main,
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor:
                                selectedTransaction?.transaction_method ===
                                "purchase"
                                  ? "green"
                                  : theme.palette.error.main,
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor:
                                selectedTransaction?.transaction_method ===
                                "purchase"
                                  ? "green"
                                  : theme.palette.error.main,
                            },
                          }}
                          onChange={(event, value) =>
                            setSelectedTransaction((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    transaction_method: value || "",
                                  }
                                : null
                            )
                          }
                          renderInput={(params) => <TextField {...params} />}
                          renderOption={(props, option) => (
                            <li
                              {...props}
                              style={{
                                color: option === "purchase" ? "green" : "red",
                                textTransform: "capitalize",
                              }}
                            >
                              {option}
                            </li>
                          )}
                        />
                      </Box>

                      <Box sx={{ flex: "calc(50% - 1rem)" }}>
                        <TypographyLabel title="Broker Code" />
                        <Autocomplete
                          size="small"
                          options={brokerOptions}
                          getOptionLabel={(option) =>
                            `${option.broker_name} (${option.broker_code})`
                          }
                          value={
                            brokerOptions.find(
                              (option) =>
                                option.broker_id === selectedTransaction?.broker
                            ) || null
                          }
                          onChange={(event, value) =>
                            setSelectedTransaction((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    broker: value?.broker_id || "",
                                  }
                                : null
                            )
                          }
                          renderInput={(params) => <TextField {...params} />}
                        />
                      </Box>

                      <Box sx={{ flex: "calc(50% - 1rem)" }}>
                        <TypographyLabel title="Unit" />
                        <TextField
                          sx={{ width: "100%" }}
                          size="small"
                          value={selectedTransaction?.txn_units || ""}
                          onChange={(e) =>
                            setSelectedTransaction((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    txn_units: Number(e.target.value),
                                  }
                                : null
                            )
                          }
                        />
                      </Box>
                      <Box sx={{ flex: "calc(50% - 1rem)" }}>
                        <TypographyLabel title="Rate" />
                        <TextField
                          sx={{ width: "100%" }}
                          size="small"
                          value={selectedTransaction?.txn_price}
                          onChange={(e) =>
                            setSelectedTransaction((prev) =>
                              prev
                                ? { ...prev, txn_price: e.target.value }
                                : null
                            )
                          }
                        />
                      </Box>
                    </Box>
                  </DialogContent>
                  <DialogActions>
                    <Button
                      onClick={() => setOpenEditDialog(false)}
                      color="primary"
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleEditSave} color="primary">
                      Save
                    </Button>
                  </DialogActions>
                </Dialog>

                <Dialog
                  open={openDeleteDialog}
                  onClose={() => setOpenDeleteDialog(false)}
                >
                  <DialogTitle>Confirm Delete</DialogTitle>
                  <DialogContent>
                    <Typography>
                      Are you sure you want to delete this transaction?
                    </Typography>
                  </DialogContent>
                  <DialogActions>
                    <Button
                      onClick={() => setOpenDeleteDialog(false)}
                      color="primary"
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleDeleteConfirm} color="error">
                      Delete
                    </Button>
                  </DialogActions>
                </Dialog>
              </Box>
            </>
          )}
        </Box>
      )}
    </React.Fragment>
  );
};

export default TransactionEntryModal;

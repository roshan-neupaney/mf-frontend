import React, { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import axios from "axios";
import {
  Box,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Typography,
  Button,
  TextField,
  IconButton,
  Autocomplete,
  Input,
} from "@mui/material";
import { TableCellProps } from "@mui/material/TableCell";
import { useTheme, styled } from "@mui/material/styles";

//mui datepickers
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

//mui icons
import Add from "@mui/icons-material/Add";
import UploadIcon from "@mui/icons-material/Upload";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";

//components
import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import SchemeName from "components/Scheme Field/SchemeName";
import TypographyLabel from "components/InputLabel/TypographyLabel";

//react-query

import { useGetAllSubLedgerHeadList } from "services/SubLedgerHeadServices";
import { useJournalEntriesMutation } from "services/Journal Entries/journalEntriesServices";
import { DateFormatterDays } from "utils/DaysDateFormatter";

const columns = [
  {
    label: "S.No",
    width: "7%",
  },
  {
    label: "Particulars",
    width: "43%",
  },
  {
    label: "Debit",
    width: "17%",
  },
  {
    label: "Credit",
    width: "17%",
  },
  {
    label: "Description",
    width: "30%",
  },
];

const DefTableCell = styled(TableCell)<TableCellProps>(({ theme }) => ({
  height: "1rem",
  padding: "0rem",
  lineHeight: 1.5,
  fontFamily: "inherit",
  borderRight: `1px solid ${theme.palette.secondary.lightGrey}`,
  borderBottom: `1px solid ${theme.palette.secondary.lightGrey}`,

  "&.MuiTableCell-root:last-child": {
    borderRight: "none",
  },
}));

export default function JournalEntryIndex() {
  const theme = useTheme();
  let totalDebit = 0;
  let totalCredit = 0;
  const [rows, setRows] = useState([
    {
      sn: 1,
      ledgerHead: "",
      debit: 0,
      credit: 0,
      description: "",
      ledgerHead_id: null,
    },
    {
      sn: 2,
      ledgerHead: "",
      debit: 0,
      credit: 0,
      description: "",
      ledgerHead_id: null,
    },
  ]);

  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate);

  const date = dayjs(Date.now());
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [transDate, setTransDate] = useState<Dayjs>(date);
  const [chequeNumber, setChequeNumber] = useState<string>("");
  const [globalNarration, setGlobalNarration] = useState<string>("");
  const [uploadDocument, setUploadDocument] = useState<File | null>(null);
  const [ledgerHeadOptions, setLedgerHeadOptions] = useState([]);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);

  const { data: subLedgerHeadData, isPending: subLedgerHeadPending } =
    useGetAllSubLedgerHeadList();

  const { mutate: journalEntryMutate, isPending: journalEntryPending } =
    useJournalEntriesMutation();

  useEffect(() => {
    if (subLedgerHeadData) {
      const ledgerHeadObj = subLedgerHeadData?.responseData?.map((item) => ({
        id: item.id,
        label: item.sub_ledger_head,
      }));
      setLedgerHeadOptions(ledgerHeadObj);
    }
  }, [subLedgerHeadPending, subLedgerHeadData]);

  const handleRowChange = (index: number, field: number | string, value) => {
    const updatedRows = [...rows];
    if (typeof value === "object" && "id" in value) {
      updatedRows[index][field] = value.label;
      updatedRows[index][`${field}_id`] = value.id;
    } else {
      updatedRows[index][field] = value;
    }
    setRows(updatedRows);
  };

  const handleAddRow = () => {
    const firstRow = {
      sn: rows.length + 1,
      ledgerHead: "",
      debit: 0,
      credit: 0,
      description: "",
      ledgerHead_id: null,
    };
    const secondRow = {
      sn: rows.length + 2,
      ledgerHead: "",
      debit: 0,
      credit: 0,
      description: "",
      ledgerHead_id: null,
    };
    const thirdRow = {
      sn: rows.length + 3,
      ledgerHead: "",
      debit: 0,
      credit: 0,
      description: "",
      ledgerHead_id: null,
    };
    setRows([...rows, firstRow, secondRow, thirdRow]);
  };

  const handleClear = () => {
    setRows([
      {
        sn: 1,
        ledgerHead: "",
        debit: 0,
        credit: 0,
        description: "",
        ledgerHead_id: null,
      },
      {
        sn: 2,
        ledgerHead: "",
        debit: 0,
        credit: 0,
        description: "",
        ledgerHead_id: null,
      },
    ]);
  };

  const handleDeleteClick = (index: number) => {
    if (rows.length === 1) return;
    const updatedRows = rows.filter((_, i) => i !== index);
    setRows(updatedRows.map((row, idx) => ({ ...row, sn: idx + 1 })));
  };

  totalDebit = rows.reduce((total, item) => {
    const debit = Number(item.debit);
    if (!isNaN(debit)) {
      total += debit;
    }
    return total;
  }, 0);

  totalCredit = rows.reduce((total, item) => {
    const debit = Number(item.credit);
    if (!isNaN(debit)) {
      total += debit;
    }
    return total;
  }, 0);

  const handleAddEntry = () => {
    if (
      totalDebit.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) !==
      totalCredit.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    ) {
      setSnackbarErrorOpen(true);
      setErrorMsg("Total debit and credit amount are not equal");
      return;
    }
    if (transDate === null) {
      setSnackbarErrorOpen(true);
      setErrorMsg("Transaction Date is Required.");
      return;
    }
    const entries = rows.map((entry) => {
      return {
        sub_ledger_id: entry.ledgerHead_id,
        dr: entry.debit > 0 ? Number(entry.debit) : null,
        cr: entry.credit > 0 ? Number(entry.credit) : null,
        description: entry.description,
      };
    });

    if (
      entries[0].sub_ledger_id === null &&
      entries[1].sub_ledger_id === null
    ) {
      setErrorMsg("Please Select at least one Ledger Head.");
      setSnackbarErrorOpen(true);
      return;
    }
    if (globalNarration.trim() === "") {
      setErrorMsg("Please Provide Narration for Journal Entry.");
      setSnackbarErrorOpen(true);
      return;
    }

    if (uploadDocument && uploadDocument.size > 1 * 1024 * 1024) {
      setSnackbarErrorOpen(true);
      setErrorMsg("File size exceeds 1MB limit.");
      return;
    }

    const formattedDate = transDate.format("YYYY-MM-DD");
    const finalData = {
      entries,
      dr_total: totalDebit,
      cr_total: totalCredit,
      transaction_date: formattedDate,
      cheque_number: chequeNumber,
      journal_narration: globalNarration,
      file: uploadDocument,
    };
    journalEntryMutate(finalData, {
      onSuccess: () => {
        setChequeNumber("");
        setGlobalNarration("");
        setSnackbarOpen(true);
        setRows([
          {
            sn: 1,
            ledgerHead: "",
            debit: 0,
            credit: 0,
            description: "",
            ledgerHead_id: null,
          },
          {
            sn: 2,
            ledgerHead: "",
            debit: 0,
            credit: 0,
            description: "",
            ledgerHead_id: null,
          },
        ]);
      },
      onError: (error) => {
        setSnackbarErrorOpen(true);
        if (axios.isAxiosError(error) && error.response) {
          setErrorMsg(
            error.response.data.responseData.details
              ? error.response?.data.responseData.details
              : error.response?.data.responseData?.detail
              ? error.response?.data.responseData?.detail
              : error.response.data.responseData
              ? error.response?.data.responseData
              : "Error Occured While Creating Journal Entry."
          );
        }
      },
    });
  };

  return (
    <React.Fragment>
      {snackbarOpen && (
        <SuccessBar
          snackbarOpen={snackbarOpen}
          setSnackbarOpen={setSnackbarOpen}
          message="Journal Entry Added successfully"
        />
      )}
      {snackbarErrorOpen && (
        <ErrorBar
          snackbarOpen={snackbarErrorOpen}
          setSnackbarOpen={setSnackbarErrorOpen}
          message={errorMsg}
        />
      )}

      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          gap: 2,
          mt: 3,
          mb: 2,
          alignItems: "center",
          width: { sm: "80%", md: "80%" },
        }}
      >
        <SchemeName />
        <Box>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TypographyLabel title={"Transaction Date"} />
            <DatePicker
              maxDate={dayjs()}
              minDate={dayjs(dayCloseNAVDate ? MinDaycloseDate : allotmentDate)}
              value={transDate}
              onChange={(val) => setTransDate(val)}
              sx={{
                "& .MuiSvgIcon-root": {
                  width: "16px",
                  height: "16px",
                  fontSize: "14px",
                  fontWeight: "400px",
                },
              }}
              slotProps={{
                textField: { size: "small" },
              }}
            />
          </LocalizationProvider>
        </Box>
        <Box>
          <TypographyLabel title="Cheque Number" />
          <TextField
            sx={{ width: "110%" }}
            size="small"
            value={chequeNumber}
            onChange={(e) => setChequeNumber(e.target.value)}
            placeholder="Enter Cheque Number"
          />
        </Box>
      </Box>

      <Box>
        <TypographyLabel title="Upload Document (Limit: 1MB)" />
        <Button
          variant="outlined"
          component="label"
          size="small"
          sx={{
            padding: "4px 8px",
            backgroundColor: theme.palette.grey[100],

            color: theme.palette.primary[800],
            textTransform: "none",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          <UploadIcon /> {uploadDocument ? uploadDocument.name : "Choose File"}
          <Input
            type="file"
            inputProps={{
              accept: ".pdf,.csv,.xlsx,.jpg,.jpeg,.png,.svg,.webp",
            }}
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

      <Box sx={{ my: 2 }}>
        <HeaderDesc title="Journal Entries" />
      </Box>

      <Table sx={{ }}>
        <TableHead>
          <TableRow>
            {columns?.map((item, index) => (
              <DefTableCell
                key={index}
                sx={{
                  width: item.width,
                  p: 1.5,
                  textAlign: index === 2 || index === 3 ? "end" : "start",
                  fontSize: "14px",
                  fontWeight: "400px",
                }}
              >
                {item.label}
              </DefTableCell>
            ))}
            <DefTableCell
              sx={{
                p: 1,
              }}
            ></DefTableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {Object.keys(row).map((field, cellIndex) => {
                return (
                  field !== "ledgerHead_id" && (
                    <DefTableCell key={cellIndex} sx={{}}>
                      {cellIndex === 1 ? (
                        <Autocomplete
                          size="small"
                          value={row[field] || null}
                          onChange={(event: any, newValue: string | null) =>
                            handleRowChange(rowIndex, field, newValue)
                          }
                          options={ledgerHeadOptions}
                          isOptionEqualToValue={(option, value) =>
                            option.label === value
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              sx={{
                                p: 0,
                                borderRadius: 0,
                                fontSize: "14px",
                                fontWeight: "400px",
                                "& .MuiOutlinedInput-input": {
                                  color: theme.palette.secondary[700],
                                },
                                "& .MuiOutlinedInput-root": {
                                  "&:hover fieldset": {
                                    borderColor: "#B2BAC2",
                                  },
                                  "&.Mui-focused fieldset": {
                                    borderColor: theme.palette.secondary.main,
                                  },
                                },
                                "& MuiOutlinedInput-input:Mui-focused": {
                                  borderColor: theme.palette.secondary[700],
                                },
                                "& .MuiOutlinedInput-notchedOutline": {
                                  border: "1px solid transparent",
                                  borderRadius: 0,
                                },
                              }}
                            />
                          )}
                        />
                      ) : (
                        <TextField
                          fullWidth
                          size="small"
                          value={row[field] === 0 ? "" : row[field]}
                          onChange={(e) =>
                            handleRowChange(rowIndex, field, e.target.value)
                          }
                          inputProps={{
                            readOnly:
                              cellIndex === 0
                                ? true
                                : field === "credit" &&
                                  Number(row["debit"]) !== 0
                                ? true
                                : field === "debit" &&
                                  Number(row["credit"]) !== 0
                                ? true
                                : false,
                            style: {
                              textAlign:
                                cellIndex === 2 || cellIndex === 3
                                  ? "end"
                                  : cellIndex === 0
                                  ? "center"
                                  : "start",
                            },
                          }}
                          sx={{
                            p: 0,
                            borderRadius: 0,
                            fontSize: "14px",
                            fontWeight: "400px",
                            "& .MuiOutlinedInput-input": {
                              color: theme.palette.secondary[700],
                              width: "100%",
                            },
                            "& .MuiOutlinedInput-root": {
                              "&:hover fieldset": {
                                borderColor: "#B2BAC2",
                              },
                              "&.Mui-focused fieldset": {
                                borderColor: theme.palette.secondary.main,
                              },
                            },
                            "& .MuiOutlinedInput-notchedOutline": {
                              border: "1px solid transparent",
                              borderRadius: 0,
                            },
                          }}
                        />
                      )}
                    </DefTableCell>
                  )
                );
              })}
              <DefTableCell
                sx={{
                  textAlign: "center",
                  fontSize: "14px",
                  fontWeight: "400px",
                }}
              >
                <IconButton onClick={() => handleDeleteClick(rowIndex)}>
                  <DeleteOutlined />
                </IconButton>
              </DefTableCell>
            </TableRow>
          ))}
          <TableRow>
            <DefTableCell
              sx={{
                p: 1,
                textAlign: "center",
                fontSize: "14px",
                fontWeight: "400px",
              }}
            >
              <IconButton
                onClick={() => {
                  setRows([
                    ...rows,
                    {
                      sn: rows.length + 1,
                      ledgerHead: "",
                      debit: 0,
                      credit: 0,
                      description: "",
                      ledgerHead_id: null,
                    },
                  ]);
                }}
                sx={{
                  bgcolor: theme.palette.primary[1100],
                  fontSize: "14px",
                  fontWeight: "400px",
                  color: "#fff",
                  p: 0,
                  "&:hover": {
                    bgcolor: theme.palette.secondary.main,
                  },
                }}
              >
                <Add sx={{ fontSize: "1.2rem" }} />
              </IconButton>
            </DefTableCell>
            <DefTableCell></DefTableCell>
            <DefTableCell></DefTableCell>
            <DefTableCell></DefTableCell>
            <DefTableCell></DefTableCell>
            <DefTableCell></DefTableCell>
          </TableRow>

          <TableRow
            sx={{
              bgcolor: theme.palette.background.light,
              borderBottom: "none",
              fontSize: "14px",
              fontWeight: "400px",
            }}
          >
            <TableCell
              colSpan={2}
              sx={{
                p: "0.3rem",
                textAlign: "center",
                color: theme.palette.secondary[700],
                fontSize: "14px",
                fontWeight: "400px",
              }}
            >
              Total
            </TableCell>
            <TableCell
              sx={{
                p: "0.3rem",
                textAlign: "center",
                color: theme.palette.secondary[700],
                fontSize: "14px",
                fontWeight: "400px",
              }}
            >
              {totalDebit.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </TableCell>
            <TableCell
              sx={{
                p: "0.3rem",
                textAlign: "center",
                color: theme.palette.secondary[700],
                fontSize: "14px",
                fontWeight: "400px",
              }}
            >
              {totalCredit.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <Box
        sx={{
          display: "flex",
          gap: 1,
          my: 2,
        }}
      >
        <Button
          variant="contained"
          onClick={handleAddRow}
          size="small"
          sx={{
            boxShadow: "none",
            display: "flex",
            flexDirection: "row",
            gap: 1,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "100px",
            bgcolor: theme.palette.background.light,
            color: theme.palette.primary[1100],
            "&:hover": {
              bgcolor: theme.palette.secondary[300],
              boxShadow: "none",
            },
          }}
        >
          <Box
            sx={{
              bgcolor: theme.palette.primary[1100],
              color: "#fff",
              display: "flex",
              borderRadius: "50%",
            }}
          >
            <Add sx={{ fontSize: "1.2rem" }} />
          </Box>
          <Typography sx={{ fontSize: "14px" }}>Add Lines</Typography>
        </Button>

        <Button
          variant="outlined"
          onClick={handleClear}
          size="small"
          sx={{
            borderRadius: "100px",
          }}
        >
          Clear Lines
        </Button>
      </Box>

      <Box sx={{ my: 3 }}>
        <HeaderDesc title="Narration" />
        <TextField
          size="small"
          value={globalNarration}
          onChange={(e) => setGlobalNarration(e.target.value)}
          placeholder="Enter Narration"
          multiline
          rows={2}
          sx={{
            mt: 1,
            width: "30%",
          }}
        />
      </Box>

      <RoundedButton
        title1="Add Entry"
        onClick1={handleAddEntry}
        loading={journalEntryPending}
      />
    </React.Fragment>
  );
}

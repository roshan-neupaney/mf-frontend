import React, { useEffect, useState } from "react";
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
} from "@mui/material";
import Add from "@mui/icons-material/Add";
import { useTheme, styled } from "@mui/material/styles";
import { TableCellProps } from "@mui/material/TableCell";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";

import { usePatchCommissionRate } from "services/CommissionRate/CommissionRate";

const columns = [
  { label: "S.No", width: "7%" },
  { label: "Security Type", width: "20%" },
  { label: "Minimum Range", width: "20%" },
  { label: "Maximum Range", width: "20%" },
  { label: "Commission Rate (%)", width: "20%" },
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

const shareTypeOptions = [
  { label: "Equity Shares", id: 1, value: "equity_shares" },
  { label: "Corporate Debentures", id: 2, value: "corporate_debentures" },
  { label: "Government Bonds", id: 3, value: "government_bonds" },
  { label: "Mutual Funds", id: 4, value: "mutual_funds" },
  { label: "Preference Shares", id: 5, value: "preference_shares" },
];

export default function CommissionEntry() {
  const theme = useTheme();

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [ledgerHeadOptions, setLedgerHeadOptions] = useState([]);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [rows, setRows] = useState([
    {
      sn: 1,
      shareType: "",
      rangeFrom: 0,
      rangeTo: 0,
      commissionRate: 0,
    },
  ]);

  const { mutate: MutateCommission, isPending } = usePatchCommissionRate();

  useEffect(() => {
    if (shareTypeOptions) {
      setLedgerHeadOptions(shareTypeOptions);
    }
  }, []);

  // const handleRowChange = (index: number, field: string, value: any) => {
  //   const updatedRows = rows.map((row, i) => {
  //     if (i === index) {
  //       const updatedRow =
  //         typeof value === "object" && "id" in value
  //           ? { ...row, [field]: value.label }
  //           : { ...row, [field]: value };
  //       return updatedRow;
  //     }
  //     return row;
  //   });

  //   setRows(updatedRows);
  // };

  const handleRowChange = (index: number, field: string, value: any) => {
    if (
      (field === "rangeFrom" ||
        field === "rangeTo" ||
        field === "commissionRate") &&
      value < 0
    ) {
      setErrorMessage("Negative values are not allowed for numeric fields.");
      setSnackbarErrorOpen(true);
      return;
    }

    const updatedRows = rows.map((row, i) => {
      if (i === index) {
        const updatedRow =
          typeof value === "object" && "id" in value
            ? { ...row, [field]: value.label }
            : { ...row, [field]: value };
        return updatedRow;
      }
      return row;
    });

    setRows(updatedRows);
  };

  const handleAddRow = () => {
    const newRows = Array.from({ length: 2 }, (_, i) => ({
      sn: rows.length + i + 1,
      shareType: "",
      rangeFrom: 0,
      rangeTo: 0,
      commissionRate: 0,
    }));
    setRows([...rows, ...newRows]);
  };

  const handleClear = () => {
    setRows([
      {
        sn: 1,
        shareType: "",
        rangeFrom: 0,
        rangeTo: 0,
        commissionRate: 0,
      },
    ]);
  };

  const handleDeleteClick = (index: number) => {
    if (rows.length === 1) return;
    const updatedRows = rows.filter((_, i) => i !== index);
    setRows(updatedRows.map((row, idx) => ({ ...row, sn: idx + 1 })));
  };

  const handleAddCommissionRate = () => {
    const payload = rows.map((row) => {
      const { shareType, rangeFrom, rangeTo, commissionRate } = row;
      const ShareType = ledgerHeadOptions.find((data) => {
        if (data.label === shareType) {
          return data;
        }
      });
      return {
        share_types: shareType && ShareType.value,
        min_range: rangeFrom,
        max_range: rangeTo,
        commission_rate: commissionRate,
      };
    });

    MutateCommission(payload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        setRows([
          {
            sn: 1,
            shareType: "",
            rangeFrom: 0,
            rangeTo: 0,
            commissionRate: 0,
          },
        ]);
      },

      onError: (error) => {
        setSnackbarErrorOpen(true);

        if (axios.isAxiosError(error) && error.response) {
          const errorData = error.response?.data?.responseData.error || "";
          const errorMatch = errorData.match(/(?<=string=').*?(?=', code=)/);
          setErrorMessage(
            error.response.data.responseData.error
              ? errorMatch[0]
              : "Error in submitting data!"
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
          message="Commission Rate Updated Successfully"
          setSnackbarOpen={setSnackbarOpen}
        />
      )}

      {snackbarErrorOpen && (
        <ErrorBar
          snackbarOpen={snackbarErrorOpen}
          message={errorMessage}
          setSnackbarOpen={setSnackbarErrorOpen}
        />
      )}

      <Box sx={{ my: 3 }}>
        <HeaderDesc title="Set Commission Rate" />
      </Box>
      <Table 
      sx={{ 
        // width: { xs: "110%", lg: "165%" } 
      }}>
        <TableHead>
          <TableRow>
            {columns?.map((item, index) => (
              <DefTableCell
                key={index}
                sx={{
                  width: item.width,
                  p: 1.5,
                  textAlign: index === 2 || index === 3 ? "end" : "start",
                }}
              >
                {item.label}
              </DefTableCell>
            ))}
            <DefTableCell sx={{ p: 1 }}></DefTableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {Object.keys(row).map(
                (field, cellIndex) =>
                  field !== "ledgerHead_id" && (
                    <DefTableCell key={cellIndex}>
                      {cellIndex === 1 ? (
                        <Autocomplete
                          size="small"
                          value={row[field]}
                          onChange={(event, newValue) =>
                            handleRowChange(rowIndex, field, newValue)
                          }
                          options={ledgerHeadOptions}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              sx={{
                                p: 0,
                                borderRadius: 0,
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
                            min: 0,
                            readOnly: cellIndex === 0 ? true : false,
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
                            "& .MuiOutlinedInput-notchedOutline": {
                              border: "1px solid transparent",
                              borderRadius: 0,
                            },
                          }}
                        />
                      )}
                    </DefTableCell>
                  )
              )}
              <DefTableCell sx={{ textAlign: "center" }}>
                <IconButton onClick={() => handleDeleteClick(rowIndex)}>
                  <DeleteOutlined />
                </IconButton>
              </DefTableCell>
            </TableRow>
          ))}
          <TableRow>
            <DefTableCell sx={{ p: 1, textAlign: "center" }}>
              <IconButton
                onClick={() => {
                  setRows([
                    ...rows,
                    {
                      sn: rows.length + 1,
                      shareType: "",
                      rangeFrom: 0,
                      rangeTo: 0,
                      commissionRate: 0,
                    },
                  ]);
                }}
                sx={{
                  bgcolor: theme.palette.primary[1100],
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
        </TableBody>
      </Table>

      <Box sx={{ display: "flex", gap: 1, my: 2 }}>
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
          sx={{ borderRadius: "100px" }}
        >
          Clear Lines
        </Button>
      </Box>

      <RoundedButton
        title1="Add Entry"
        onClick1={handleAddCommissionRate}
        loading={isPending}
      />
    </React.Fragment>
  );
}

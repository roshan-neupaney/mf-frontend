import React, { useState } from "react";
import dayjs from "dayjs";
import axios from "axios";
import {
  Box,
  Typography,
  Modal,
  Grid,
  useTheme,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";

import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import TypographyLabel from "components/InputLabel/TypographyLabel";

import { usePatchAllotIPOFPO } from "services/ipo/ipoServices";
import { isEmptyValue } from "utils/EmptyValue";

const style = {
  position: "absolute" as "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "100%",
  maxWidth: "750px",
  bgcolor: "background.paper",
  borderRadius: "15px",
  p: 3,
  maxHeight: "92vh",
  overflowY: "auto",
};

interface IPOAllotsUnitModalProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  data: Record<string, string>;
  ipoId: number;
}

const AllotsUnitModalIpo: React.FC<IPOAllotsUnitModalProps> = ({
  open,
  setOpen,
  data,
  ipoId,
}) => {
  const theme = useTheme();
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate);

  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [allotedUnits, setAllotedUnits] = useState<string>("");
  const [allotmentRemarks, setAllotmentRemarks] = useState<string>("");
  const [applyDate, setApplyDate] = useState<dayjs.Dayjs | null>(null);
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);
  const [snackbarSuccessOpen, setSnackbarSuccessOpen] =
    useState<boolean>(false);

  const handleClose = () => setOpen(false);

  const { mutate: allotIPOFPO, isPending: IPODetailPending } =
    usePatchAllotIPOFPO();

  const handleConfirm = () => {

    if (isEmptyValue(allotedUnits)) {
      setErrorMsgs("Alloted Units is required.");
      setSnackbarErrorOpen(true);
      return;
    }
    if (Number(allotedUnits) < 0) {
      setErrorMsgs("Alloted Units cannot be negative.");
      setSnackbarErrorOpen(true);
      return;
    }
    if (isEmptyValue(allotmentRemarks)) {
      setErrorMsgs("Allotment Remarks is required.");
      setSnackbarErrorOpen(true);
      return;
    }

    allotIPOFPO(
      {
        allotted_ipo_id: String(ipoId),
        alloted_units: Number(allotedUnits),
        alloted_date: applyDate
          ? applyDate.format("YYYY-MM-DD")
          : dayjs(new Date()).format("YYYY-MM-DD"),
        remarks: allotmentRemarks,
      },
      {
        onSuccess: () => {
          setErrorMsgs(null);
          setSuccessMsgs("IPO details updated successfully.");
          setSnackbarSuccessOpen(true);
          setOpen(false);
        },
        onError: (error) => {
          if (axios.isAxiosError(error) && error.response) {
            const data = error.response.data;
            setErrorMsgs(
              data.details
                ? data.details
                : data.alloted_units.details
                ? data.alloted_units.details
                : data.alloted_date
                ? data.alloted_date[0]
                : "Error while updating IPO details"
            );
          }
          setSnackbarErrorOpen(true);
        },
      }
    );
  };

  if (!open) {
    return null;
  }

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {/* <HeaderDesc title="Details" /> */}
            <Box></Box>
            <CloseIcon
              sx={{ marginRight: "5px", cursor: "pointer" }}
              onClick={handleClose}
            />
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={12} md={5}>
              <Box sx={{ mb: 2 }}>
                <HeaderDesc title="Allotment Details" />
              </Box>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ mb: 1 }}>
                  <TypographyLabel title={"Alloted Units"} />
                  <TextField
                    size="small"
                    id="alloted_units"
                    name="alloted_units"
                    value={allotedUnits}
                    onChange={(e) => {
                      const value = e.target.value;
                      const regex = /^-?\d*\.?\d{0,2}$/;
                      if (regex.test(value)) {
                        setAllotedUnits(value);
                      }
                    }}
                    sx={{
                      width: "240px",
                      "& .MuiSvgIcon-root": {
                        width: "16px",
                        height: "16px",
                      },
                    }}
                   
                  />
                </Box>
                <Box sx={{ mb: 1 }}>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <Box sx={{ margin: 0, padding: 0 }}>
                      <TypographyLabel title={"Allotment Date"} />
                      <DatePicker
                        sx={{
                          width: "240px",
                          "& .MuiSvgIcon-root": {
                            width: "16px",
                            height: "16px",
                          },
                        }}
                        slotProps={{
                          textField: {
                            size: "small",
                          },
                        }}
                        value={applyDate || dayjs(new Date())}
                        onChange={(newValue) => setApplyDate(newValue)}
                        minDate={dayjs(
                          dayCloseNAVDate ? MinDaycloseDate : allotmentDate
                        )}
                      />
                    </Box>
                  </LocalizationProvider>
                </Box>
                <Box>
                  <TypographyLabel title={"Allotment Remarks"} />

                  <TextField
                    id="remarks"
                    name="remarks"
                    value={allotmentRemarks}
                    onChange={(e) => setAllotmentRemarks(e.target.value)}
                    multiline
                    rows={1}
                    sx={{
                      width: "240px",
                    }}
                  />
                  
                </Box>
                <RoundedButton
                  title1="Confirm"
                  onClick1={handleConfirm}
                  loading={IPODetailPending}
                />
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <HeaderDesc title="Entry Details" />

              <Box sx={{ mb: 2, mt: 1}}>
                {Object.entries(data).map(([key, value]) => (
                  <Box
                    key={key}
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      borderBottom: `1px solid ${theme.palette.secondary.lightGrey}`,
                      padding: "8px 0",
                    }}
                  >
                    <Typography sx={{ fontWeight: "bold" }}>{key}</Typography>
                    <Typography
                      sx={{
                        color: theme.palette.secondary[700],
                        textTransform: "capitalize",
                      }}
                    >
                      {value}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Modal>
      <SuccessBar
        snackbarOpen={snackbarSuccessOpen}
        setSnackbarOpen={setSnackbarSuccessOpen}
        message={successMsgs}
      />
      <ErrorBar
        snackbarOpen={snackbarErrorOpen}
        setSnackbarOpen={setSnackbarErrorOpen}
        message={errorMsgs}
      />
    </>
  );
};

export default AllotsUnitModalIpo;

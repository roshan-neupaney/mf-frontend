/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
import { Empty } from "antd";
import { PaginationState } from "@tanstack/react-table";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { Box, Button, Typography, styled, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import SearchText from "components/Button/Search";
import { useGlobalStore } from "store/GlobalStore";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import ReceiptTable from "components/Table/TanstackTable";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import { DateFormatterDays } from "utils/DaysDateFormatter";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { LTPUpdateTableHeader } from "constants/LTPUpdate/LTPUpdateTableHeader";

import {
  useGetPendingLTPUpdateList,
  usePostLTPUpload,
} from "services/LTPUpdate/LTPUpdateServices";

interface FileInput {
  lastModified?: number;
  lastModifiedDate?: Date;
  name: string;
  size: number;
  type: string;
  webkitRelativePath?: string;
}

const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});

const LTPUpdateImport = () => {
  const theme = useTheme();
  const allotmentDate = useGlobalStore((state) => state.allotmentDate);
  const dayCloseNAVDate = useGlobalStore((state) => state.dayCloseDate);

  const MinDaycloseDate =
    dayjs(dayCloseNAVDate) === dayjs()
      ? dayCloseNAVDate
      : DateFormatterDays.format(dayCloseNAVDate);

  const hiddenFileInput = useRef(null);
  const [date, setDate] = useState(dayjs());
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [pageSize, setPageSize] = useState<string>("10");
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [successMsgs, setSuccessMsgs] = useState<string>("");
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [fileUpload, setFileUpload] = useState<FileInput>(null);
  const [errorSnackbarOpen, setErrorSnackbarOpen] = useState<boolean>(false);
  const [successSnackbarOpen, setSuccessSnackbarOpen] =
    useState<boolean>(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });

  const { data: ltpUpdateData, refetch: ltpUpdateDataRefetch } =
    useGetPendingLTPUpdateList(
      pagination?.pageIndex + 1,
      searchFilter ? searchFilter : "",
      pageSize,
      "all"
    );

  const { mutate: postLTPUpload, isPending } = usePostLTPUpload();

  const toalPageCount = Math.ceil(ltpUpdateData?.count / Number(pageSize));

  useEffect(() => {
    if (ltpUpdateData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (ltpUpdateData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [ltpUpdateData]);

  const handleCSVUpload = async (e) => {
    const uploadedFile = e.target.files[0];
    setFile(uploadedFile);
    setFileUpload(uploadedFile);
  };

  const handleFileUpload = async () => {
    const payload = new FormData();
    payload.append("file", file);
    payload.append("date", date.format("YYYY-MM-DD"));

    postLTPUpload(payload, {
      onSuccess: (response) => {
        if (response.isSuccess) {
          setSuccessMsgs(response?.message);
          setSuccessSnackbarOpen(true);
          setFileUpload(null);
          setFile(null);
        }
      },
      onError: (error) => {
        if (axios.isAxiosError(error) && error.response) {
          setErrorMsgs(
            error?.response?.data?.file
              ? error?.response?.data?.file
              : "Error occured while uploading file."
          );
          setErrorSnackbarOpen(true);
        }
      },
    });
  };

  const handleFileUploadClick = () => {
    hiddenFileInput.current.click();
  };

  const debouncedSetValue = useCallback(
    debounce((value) => {
      setSearchFilter(value);
      setPagination({ pageIndex: 0, pageSize: 20 });
    }, 500),
    [searchFilter]
  );

  useEffect(() => {
    ltpUpdateDataRefetch();
  }, [searchFilter]);

  const handleReset = () => {
    setSearchFilter("");
    ltpUpdateDataRefetch();
  };

  return (
    <>
      <SuccessBar
        snackbarOpen={successSnackbarOpen}
        setSnackbarOpen={setSuccessSnackbarOpen}
        message={successMsgs}
      />
      <ErrorBar
        snackbarOpen={errorSnackbarOpen}
        setSnackbarOpen={setErrorSnackbarOpen}
        message={errorMsgs}
      />
      <Box sx={{ mt: 2 }}>
        <HeaderDesc title="Upload Details" />
        <Box sx={{ mt: 2 }}>
          <TypographyLabel title="Date of Imported Data" />
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ width: "50%" }}>
              <DatePicker
                format="YYYY-MM-DD"
                maxDate={dayjs()}
                value={date}
                onChange={(newValue) => setDate(newValue)}
                slotProps={{
                  textField: {
                    size: "small",
                    sx: {
                      borderRadius: 2,
                      "& .MuiInputBase-root": {
                        borderRadius: 2,
                      },
                      "& fieldset": {
                        borderRadius: 2,
                      },
                    },
                  },
                }}
                minDate={dayjs(
                  dayCloseNAVDate ? MinDaycloseDate : allotmentDate
                )}
                sx={{
                  "& .MuiSvgIcon-root": {
                    width: "16px",
                    height: "16px",
                  },
                }}
              />
            </Box>
          </LocalizationProvider>
        </Box>

        <Box sx={{ mt: 1.5, width: "50%" }}>
          <TypographyLabel title="Upload the LTP CSV File" />
          <Button
            variant="outlined"
            startIcon={<AttachFileIcon />}
            onClick={handleFileUploadClick}
            sx={{
              borderRadius: 2,
              borderColor: theme.palette.secondary[700],
              color: theme.palette.primary[1100],
              textTransform: "none",
            }}
          >
            {fileUpload ? fileUpload.name : "Select a File"}

            <VisuallyHiddenInput
              type="file"
              hidden
              ref={hiddenFileInput}
              sx={{ display: "none" }}
              accept=".csv"
              onChange={handleCSVUpload}
            />
          </Button>
          <Box mt={1.5}>
            <RoundedButton
              title1="Create LTP"
              onClick1={handleFileUpload}
              loading={isPending}
            />
          </Box>
        </Box>

        <Box sx={{ mt: 3, display: "flex", flexDirection: "column", gap: 2 }}>
          <HeaderDesc title="LTP Imported Data" />
          <Box>
            <SearchText
              title="Search"
              onChange={(e) => debouncedSetValue(e.target.value)}
            />
          </Box>
          <Box>
            {ltpUpdateData?.results.length > 0 ? (
              <ReceiptTable
                columns={LTPUpdateTableHeader}
                data={ltpUpdateData?.results ?? []}
                pagination={pagination}
                setPagination={setPagination}
                pageCount={toalPageCount}
                next={next}
                prev={prev}
                setPageSize={setPageSize}
              />
            ) : (
              <>
                <ReceiptTable columns={LTPUpdateTableHeader} data={[]} />
                <Box
                  sx={{
                    // fontSize: "16px",
                    // fontWeight: 600,
                    // lineHeight: "19px",
                    color: "#212121",
                    textAlign: "center",
                    marginTop: "50px",
                    marginLeft: "150px",
                  }}
                >
                  <Empty description="No Data Available" />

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
              </>
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default LTPUpdateImport;

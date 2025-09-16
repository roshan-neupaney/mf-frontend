import React, { useState, useCallback, useMemo, useEffect } from "react";
import dayjs from "dayjs";
import { isAxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";
import { Box, TextField, Typography, useTheme } from "@mui/material";
import { Empty } from "antd";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import SuccessBar from "components/Snackbar/SuccessBar";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { IPOData } from "constants/Ipo/IpoTable";
import { IndeterminateCheckbox } from "components/Table/Posting Table/TableComponent";
import {
  useApprovePendingBDIPOAllotment,
  useGetBDIPOPendingAllotmentList,
} from "services/BondAndDebenture/BondDebentureIPOServices";
import { PostingTable } from "components/Table/PostingTable";
import { BDAllotmentPendingTableHeaders } from "constants/BondDebentureIPOAuction/BondDebentureIPOTableHeaders";

interface FormData {
  remarks: string;
  id: string;
  status: "approved" | "rejected";
  startDate: object;
  endDate: object;
}

interface IPOAllotementData extends IPOData {
  subRows?: IPOData[];
}

const BondAndDebentureIPOAllotmentPosting = () => {
  const theme = useTheme();
  const { control, handleSubmit, register, setValue, reset } =
    useForm<FormData>({
      defaultValues: {
        remarks: "",
        id: "",
        startDate: dayjs(),
        endDate: dayjs(),
      },
    });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState<IPOAllotementData[]>([]);

  const [selectedTransactions, setSelectedTransactions] = useState<
    IPOAllotementData[]
  >([]);
  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: IpoAllotmentPendingList, refetch } =
    useGetBDIPOPendingAllotmentList(
      pagination.pageIndex + 1,
      pageSize,
      searchData?.from_date,
      searchData?.to_date,
      searchFilter
    );
  const { mutate: IPOFPOAllotmentApprove, isPending: IPOFPOPostingPending } =
    useApprovePendingBDIPOAllotment();
  // const { mutate: IPOFPOAllotmentReject } =
  //   usePostPendingIPOFPOAllotmentReject();

  const totalPages = Math.ceil(IpoAllotmentPendingList?.count / pageSize);
  useEffect(() => {
    setDisplayData(IpoAllotmentPendingList?.results ?? []);
    if (IpoAllotmentPendingList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (IpoAllotmentPendingList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [IpoAllotmentPendingList]);

  // const handleRejectTransaction = (row: any) => {
  //   const remarkValue = remarks[row.original.id] || "";
  //   if (!remarkValue.trim()) {
  //     return;
  //   }
  //   const selectedIds = row.original.id;
  //   const payload = {
  //     ipo_rights_ids: [Number(selectedIds)],
  //     remarks: remarkValue,
  //   };

  //   IPOFPOAllotmentReject(payload, {
  //     onSuccess: () => {
  //       setSuccessMessage(
  //         `${row.original.share_application_type} of ${row.original.stock_name} Rejected Successfully.`
  //       );
  //       setSnackbarOpen(true);
  //       setSelectedTransactions([]);
  //     },
  //     onError: (error) => {
  //       if (isAxiosError(error) && error.response) {
  //         setErrorMessage(error.response.data.details);
  //         setErrorbarOpen(true);
  //       } else {
  //         setErrorbarOpen(true);
  //         setErrorMessage("Error occurred while Posting transactions.");
  //       }
  //     },
  //   });

  //   setRemarks((prev) => {
  //     const newRemarks = { ...prev };
  //     delete newRemarks[row.original.id];
  //     return newRemarks;
  //   });
  // };

  const handleApproveTransaction = (data: FormData) => {
    if (selectedTransactions.length === 0) {
      return;
    }
    const selectedIds = selectedTransactions.map((row) => row.id);
    const payload = {
      ipo_rights_ids: selectedIds,
      remarks: data.remarks,
    };
    IPOFPOAllotmentApprove(payload, {
      onSuccess: () => {
        setSuccessMessage("Allotment Approved Successfully");
        setSnackbarOpen(true);
        setSelectedTransactions([]);
      },
      onError: (error) => {
        if (isAxiosError(error) && error.response) {
          setErrorMessage(error.response.data.details);
          setErrorbarOpen(true);
        } else {
          setErrorbarOpen(true);
          setErrorMessage("Error occurred while Posting transactions.");
        }
      },
    });
  };

  const handleLoad = (data) => {
    setSearchFilter(data.id || "");
    if (data?.startDate && data?.endDate) {
      const fromDate = new Date(data?.startDate);
      const toDate = new Date(data?.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      if (formattedFromDate && formattedToDate) {
        setSearchData({
          from_date: formattedFromDate,
          to_date: formattedToDate,
        });
      }
    } else {
      setErrorMessage("Both start and end dates must be selected.");
      setErrorbarOpen(true);
    }
  };

  const handleReset = () => {
    setSearchFilter("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    reset();
    refetch();
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchFilter(value);
    }, 500),
    [setValue]
  );

  return (
    <React.Fragment>
      <Box
        sx={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 1 }}
      >
        <Box sx={{ width: "50px" }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            Search Filters
          </Typography>
        </Box>
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            width: "100%",
            display: "flex",
            gap: 3,
            marginTop: 1,
            ml: -1,
            mb: 0,
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            onClick={handleSubmit(handleLoad)}
          />
          <Box sx={{ mt: -2 }}>
            <DateField
              control={control}
              dateLabel1="Date (From)"
              dateLabel2="Date (To)"
              maxDateValue={dayjs()}
            />
          </Box>
          <RoundedButton title1="Load" onClick1={handleSubmit(handleLoad)} />
        </Box>

        <Box>
          {displayData?.length > 0 ? (
            <PostingTable
              data={displayData}
              columns={BDAllotmentPendingTableHeaders}
              setSelectedRows={setSelectedTransactions}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPages}
              setPageSize={setPageSize}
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
        {selectedTransactions.length > 0 && (
          <Box>
            <Box sx={{ width: "50px", mb: 1 }}>
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: 600,
                  lineHeight: "19px",
                  color: "#212121",
                  textAlign: "center",
                  width: "max-content",
                  borderBottom: `1px solid ${theme.palette.secondary.main}`,
                }}
              >
                Bulk Posting
              </Typography>
            </Box>
            <Box sx={{ mt: 0, mb: 1 }}>
              <TypographyLabel title="Remarks" />
              <Controller
                name="remarks"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    size="small"
                    sx={{ width: "200px", mt: 0.5 }}
                    multiline
                    minRows={3}
                    placeholder="Entries Approved!"
                  />
                )}
              />
            </Box>
            <Box sx={{ mt: 1 }}>
              <RoundedButton
                title1="Approve"
                onClick1={handleSubmit(handleApproveTransaction)}
                loading={IPOFPOPostingPending}
              />
            </Box>
          </Box>
        )}
      </Box>
      {snackbarOpen && (
        <SuccessBar
          snackbarOpen={snackbarOpen}
          message={successMessage}
          setSnackbarOpen={setSnackbarOpen}
        />
      )}
      {errorbarOpen && (
        <ErrorBar
          snackbarOpen={errorbarOpen}
          message={errorMessage}
          setSnackbarOpen={setErrorbarOpen}
        />
      )}
    </React.Fragment>
  );
};

export default BondAndDebentureIPOAllotmentPosting;

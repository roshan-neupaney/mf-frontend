import { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Box, Typography, useTheme } from "@mui/material";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import ErrorBar from "components/Snackbar/ErrorBar";
import ReceiptTable from "components/Table/TanstackTable";
import { useGetAllUnlistedBDList } from "services/BondAndDebenture/TransferBDServices";
import { TransferBDTableEntryHeader } from "constants/DebentureBond/TransferUnlistedBDTableHeader";

const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
    id: yup.number(),
  })
  .required();

export default function TransferBondAndDebenture() {
  const theme = useTheme();
  const { handleSubmit, register, reset, setValue } = useForm({
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
    resolver: yupResolver(schema),
  });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMsgs, setErrorMsgs] = useState<string>("");
  const [searchValue, setSearchValue] = useState<string>("");
  const [snackbarErrorOpen, setSnackbarErrorOpen] = useState<boolean>(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState({
    from_date: "",
    to_date: "",
  });

  const { data: UnlistedBDList } = useGetAllUnlistedBDList(
    searchValue,
    pageSize,
    pagination.pageIndex + 1
  );

  const totalPageCount = Math.ceil(10 / pageSize);

  const handleLoad = (data) => {
    setSearchValue(data.id || "");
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
      setErrorMsgs("Both start and end dates must be selected.");
      setSnackbarErrorOpen(true);
    }
  };

  useEffect(() => {
    setDisplayData(UnlistedBDList?.results ?? []);
    if (UnlistedBDList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (UnlistedBDList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [UnlistedBDList]);

  // const handleReset = () => {
  //   setId("");
  //   setDisplayData(unlistedStockData?.results ?? []);
  //   reset();
  // };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchValue(value);
      setValue("id", value);
    }, 500),
    [setValue]
  );

  return (
    <>
      {snackbarErrorOpen && (
        <ErrorBar
          snackbarOpen={snackbarErrorOpen}
          setSnackbarOpen={setSnackbarErrorOpen}
          message={errorMsgs}
        />
      )}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ width: "50px" }}>
          <Typography
            sx={{
              mt: 2,
              fontSize: "16px",
              fontWeight: 600,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            Unlisted Bond and Debenture
          </Typography>
        </Box>
        <Box
          component="form"
          onSubmit={handleSubmit(handleLoad)}
          sx={{
            width: "100%",
            display: "flex",
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
            onClick={handleSubmit(handleLoad)}
          />
        </Box>
        <Box>
          {[10]?.length === 0 ? (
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
                // onClick={handleReset}
                sx={{
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Reset Filters
              </Typography>
            </Box>
          ) : (
            <Box>
              <ReceiptTable
                next={next}
                prev={prev}
                data={displayData}
                pagination={pagination}
                setPageSize={setPageSize}
                pageCount={totalPageCount}
                setPagination={setPagination}
                columns={TransferBDTableEntryHeader}
              />
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
}

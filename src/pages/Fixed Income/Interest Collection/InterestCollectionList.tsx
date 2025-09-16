import { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { PaginationState } from "@tanstack/react-table";
import { Box, MenuItem, Typography, useTheme, Select } from "@mui/material";
import { Empty } from "antd";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import { useGlobalStore } from "store/GlobalStore";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ExportButton from "components/Button/ExportButton";
import ReceiptTable from "components/Table/TanstackTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { useGetApprovedInterestCollectionList } from "services/InterestCollection/InterestCollectionServices";
import { InterestCollectionTableList } from "constants/Interest Collection/InterestCollectionTableHeaderList";

const validationSchema = yup.object().shape({
  interest_type: yup.string().optional(),
  startDate: yup.object().required(),
  endDate: yup.object().required(),
  id: yup.number(),
});

const InterestCollectionList = () => {
  const theme = useTheme();
  const FYStartDate = useGlobalStore((state) => state.FYStartDate);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [id, setId] = useState<string>("");
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [interestType, setInterestType] = useState<string>(" ");

  const [searchData, setSearchData] = useState<{ [key: string]: string }>({
    from_date: "",
    to_date: "",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: InterestCollectionData } = useGetApprovedInterestCollectionList(
    searchData.from_date,
    searchData.to_date,
    interestType === " " ? "" : interestType,
    pagination.pageIndex + 1,
    id,
    pageSize
  );

  const totalPageCount = Math.ceil(
    InterestCollectionData?.responseData.count / pageSize
  );

  const handleChangeInterest = (e: { target: { value: any } }) => {
    const newSchemafield = e.target.value as string;
    setInterestType(newSchemafield);
  };

  const handleLoad = (data) => {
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
      setPagination({ pageIndex: 0, pageSize: 10 });
    }
  };

  useEffect(() => {
    if (InterestCollectionData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (InterestCollectionData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [InterestCollectionData]);

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
      setValue("id", value);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }, 500),
    [setValue]
  );

  const handleReset = () => {
    setSearchData({ from_date: "", to_date: "" });
    reset();
    setInterestType(" ");
    setId("");
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  return (
    <>
      <Box sx={{ mt: 2 }}>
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
          Interest Details
        </Typography>
        <Box sx={{ width: "80%", my: 2 }}>
          <TypographyLabel title={"Interest Type"} />
          <Controller
            name="interest_type"
            control={control}
            defaultValue="fix_deposit"
            render={({ field }) => (
              <Select
                {...field}
                size="small"
                sx={{ width: "245px" }}
                onChange={handleChangeInterest}
                value={interestType}
              >
                <MenuItem value=" ">All</MenuItem>
                <MenuItem value="fix_deposit">Fixed Deposit</MenuItem>
                <MenuItem value="call_account">Call Account</MenuItem>
                <MenuItem value="debenture">Bond and Debenture</MenuItem>
              </Select>
            )}
          />
          <Typography variant="caption" color="error">
            {errors.interest_type?.message}
          </Typography>
        </Box>
        <Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "end",
              my: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "end",
                width: "75%",
                gap: 2,
              }}
            >
              <SearchText
                title="Search"
                onChange={(e) => debouncedSetId(e.target.value)}
              />
              <Box
                component="form"
                onSubmit={handleSubmit(handleLoad)}
                sx={{ display: "flex", gap: 1, alignItems: "end" }}
              >
                <DateField
                  control={control}
                  dateLabel1="Date (From)"
                  dateLabel2="Date (To)"
                  maxDateValue={dayjs()}
                />
                <RoundedButton
                  title1="Load"
                  onClick1={handleSubmit(handleLoad)}
                />
              </Box>
            </Box>

            <ExportButton
              baseURL={`/accounting/api/v1/fix-deposit/list-approve-interest-collection/?interest_type=${
                interestType === " " ? "" : interestType
              }&page=${pagination.pageIndex + 1}&search=${id}&from_date=${
                searchData.from_date
              }&to_date=${searchData.to_date}&per_page=${pageSize}`}
              filename="Interest Collection List.csv"
            />
          </Box>

          {InterestCollectionData?.responseData?.results?.length === 0 ? (
            <Box>
              <ReceiptTable columns={InterestCollectionTableList} data={[]} />
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  flexDirection: "column",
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
            </Box>
          ) : (
            <Box>
              <ReceiptTable
                columns={InterestCollectionTableList}
                data={InterestCollectionData?.responseData?.results ?? []}
                pagination={pagination}
                setPagination={setPagination}
                next={next}
                prev={prev}
                pageCount={totalPageCount}
                setPageSize={setPageSize}
              />
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
};

export default InterestCollectionList;

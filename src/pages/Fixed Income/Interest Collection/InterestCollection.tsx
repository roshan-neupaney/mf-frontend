import React, { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { Empty } from "antd";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Box, MenuItem, Typography, useTheme, Select } from "@mui/material";

import Adjustment from "./Adjustment";
import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import RoundedButton from "components/Button/Button";
import DateField from "components/DateFilter/DateField";
import ReceiptTable from "components/Table/TanstackTable";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ExportButton from "components/Button/ExportButton";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { useGetInterestCollectionData } from "services/InterestCollection/InterestCollectionServices";

const validationSchema = yup.object().shape({
  schema_name: yup.string().required("Scheme Name is required"),
  interest_type: yup.string().required("Interest Type is required"),
  branch_name: yup.string().required("Branch Name is required").optional(),
  amount: yup
    .number()
    .required("Amount is required")
    .positive("Amount must be positive")
    .optional(),
  received_amount: yup
    .number()
    .required("Received Amount is required")
    .positive("Received Amount must be positive")
    .optional(),
  startDate: yup.object().required(),
  endDate: yup.object().required(),
  id: yup.number(),
});

export interface InterestCollectionTableHeadersEntry {
  id: number;
  interest_name: string;
  deposit_amount: string;
  interest_rate: string;
  interest_paid_amount: string;
  interest_type: string;
  status: boolean;
  created_at: string;
  updated_at: string;
  fix_deposit: number;
  debentures: string | number;
  bank_id: string;
  interval: string;
  maturity_date: string;
  accrued_interest: number;
}

const InterestCollection = () => {
  const theme = useTheme();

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
  const [showViewModal, setShowViewModal] = useState<boolean>(false);
  const [transactionSuccess, setTransactionSuccess] = useState<boolean>(false);
  const [displayData, setDisplayData] =
    useState<InterestCollectionTableHeadersEntry[]>();
  const [selectInterestCollection, setSelectInterestCollection] = useState({
    bank_id: "",
    intrest_paid_amount: "",
    id: null,
    interest_name: "",
    interest_type: "",
  });

  const [searchData, setSearchData] = useState<{
    from_date: string;
    to_date: string;
  }>({
    from_date: "",
    to_date: "",
  });

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: InterestCollectionData } = useGetInterestCollectionData(
    searchData.from_date,
    searchData?.to_date,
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
    setShowViewModal(false);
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
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
      setShowViewModal(false);
    }
  };

  useEffect(() => {
    setDisplayData(InterestCollectionData?.responseData?.results ?? []);
  }, [InterestCollectionData]);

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
      setShowViewModal(false);
      setId(value);
      setValue("id", value);
      setPagination({
        pageIndex: 0,
        pageSize: 10,
      });
    }, 500),
    [setValue]
  );

  const handleReset = () => {
    setId("");
    setSearchData({
      from_date: "",
      to_date: "",
    });
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
    reset();
    setInterestType(" ");
  };

  const InterestCollectionList: ColumnDef<InterestCollectionTableHeadersEntry>[] =
    [
      {
        header: "SN",
        accessorKey: "sn",
        cell: (data) => {
          return (
            <Typography sx={{ fontSize: "14px", fontWeight: 400 }}>
              {data.row.index + 1}
            </Typography>
          );
        },
      },
      {
        header: "Name",
        accessorKey: "interest_name",
        cell: (data) => {
          return (
            <Typography
              sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
            >
              {data.row.original.interest_name}
            </Typography>
          );
        },
      },
      {
        header: "Interest Type",
        accessorKey: "interest_type",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                textAlign: "left",
                textTransform: "capitalize",
              }}
            >
              {data?.row?.original?.interest_type?.replace("_", " ") || "-"}
            </Typography>
          );
        },
      },
      {
        header: "Deposit Amount",
        accessorKey: "deposit_amount",
        cell: (data) => {
          const CallAccount = data.row.original.interest_type;
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "60%",
              }}
            >
              {CallAccount === "call_account"
                ? "-"
                : Number(data.row.original.deposit_amount)?.toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "Interest Rate",
        accessorKey: "interest_rate",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                width: "80%",
              }}
            >
              {data.row.original.interest_rate}
            </Typography>
          );
        },
      },
      {
        header: "Interest Accrued",
        accessorKey: "interest_paid_amount",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "right",
                width: "60%",
              }}
            >
              {Number(data.row.original.interest_paid_amount)?.toLocaleString()}
            </Typography>
          );
        },
      },
      {
        header: "Interest Frequency",
        accessorKey: "interval",
        cell: (data) => {
          return (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: "400px",
                textAlign: "left",
                textTransform: "capitalize",
              }}
            >
              {data.row.original.interval ?? "N/A"}
            </Typography>
          );
        },
      },
      {
        header: "Maturity Date",
        accessorKey: "maturity_date",
        cell: (data) => {
          return (
            <Typography
              sx={{ fontSize: "14px", fontWeight: "400px", textAlign: "left" }}
            >
              {data.row.original.maturity_date ?? "-"}
            </Typography>
          );
        },
      },

      {
        header: "Actions",
        accessorKey: "actions",
        cell: (data) => {
          const handleView = () => {
            if (
              selectInterestCollection.id === data.row.original.id &&
              showViewModal
            ) {
              setShowViewModal(false);
            } else {
              setSelectInterestCollection({
                bank_id: data.row.original.bank_id,
                intrest_paid_amount: data.row.original.interest_paid_amount,
                id: data.row.original.id,
                interest_name: data.row.original.interest_name,
                interest_type: data.row.original.interest_type,
              });
              setShowViewModal(true);
              setTransactionSuccess(false);

              setTimeout(() => {
                window.scrollTo({
                  top: document.body.scrollHeight,
                  behavior: "smooth",
                });
              }, 10);
            }
          };

          return (
            <>
              <Box
                onClick={handleView}
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "center",
                  gap: 0.6,
                  "&:hover": {
                    textDecoration: "underline",
                    cursor: "pointer",
                  },
                }}
              >
                {selectInterestCollection.id === data.row.original.id &&
                showViewModal ? (
                  <VisibilityOff
                    sx={{ fontSize: "14px", fontWeight: "400px", mt: "3px" }}
                  />
                ) : (
                  <Visibility
                    sx={{
                      fontSize: "14px",
                      fontWeight: "400px",
                      color: theme.palette.primary.main,
                      mt: "3px",
                    }}
                  />
                )}
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 500,
                    color:
                      selectInterestCollection.id === data.row.original.id &&
                      showViewModal
                        ? "inherit"
                        : theme.palette.primary.main,
                  }}
                >
                  {selectInterestCollection.id === data.row.original.id &&
                  showViewModal
                    ? "Close"
                    : "Collect"}
                </Typography>
              </Box>
            </>
          );
        },
      },
    ];

  const handleTransactionSuccess = () => {
    setTransactionSuccess(true);
    setShowViewModal(false);
  };

  return (
    <React.Fragment>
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
        <Box sx={{ width: "80%", mt: 2 }}>
          <TypographyLabel title={"Scheme Name"} />
          <Controller
            name="schema_name"
            control={control}
            defaultValue="Navya Large Cap Fund"
            render={({ field }) => (
              <Select {...field} size="small" disabled>
                <MenuItem value="Navya Large Cap Fund">
                  NAVYA LARGE CAP FUND
                </MenuItem>
              </Select>
            )}
          />
          <Typography variant="caption" color="error">
            {errors.schema_name?.message}
          </Typography>
        </Box>
        <Box sx={{ width: "80%", my: 2, mb: 4 }}>
          <TypographyLabel title={"Interest Type"} />
          <Controller
            name="interest_type"
            control={control}
            defaultValue="fix_deposit"
            render={({ field }) => (
              <Select
                {...field}
                size="small"
                sx={{ width: "210px" }}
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

        <HeaderDesc title="Pending Interests" />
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
            baseURL={`/accounting/api/v1/fix-deposit/interest-collection/?interest_type=${
              interestType === " " ? "" : interestType
            }&page=${pagination.pageIndex + 1}&search=${id}&from_date=${
              searchData.from_date
            }&to_date=${searchData.to_date}&per_page=${pageSize}`}
            filename="Interest Collection List.csv"
          />
        </Box>

        {InterestCollectionData?.responseData?.results?.length === 0 ? (
          <Box
            sx={{
            }}
          >
            <ReceiptTable columns={InterestCollectionList} data={[]} />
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
          <Box
            sx={{
            }}
          >
            <ReceiptTable
              columns={InterestCollectionList}
              data={displayData ?? []}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
            />
          </Box>
        )}

        {!showViewModal && InterestCollectionData?.responseData?.length > 0 && (
          <Box sx={{ mt: 3 }}>
            <HeaderDesc title="Collection Details" />
            <Typography sx={{ color: theme.palette.grey[400], mt: 1 }}>
              Select one of the entries from the table
            </Typography>
          </Box>
        )}

        {selectInterestCollection && showViewModal && !transactionSuccess && (
          <>
            <Box sx={{ mt: 3 }}>
              <Typography
                sx={{
                  fontSize: "1.2rem",
                  fontWeight: 600,
                  lineHeight: "19px",
                  color: "#212121",
                  textAlign: "center",
                  width: "max-content",
                  borderBottom: `1px solid ${theme.palette.secondary.main}`,
                }}
              >
                {`${selectInterestCollection.interest_name} Details`}
              </Typography>
            </Box>
            <Adjustment
              adjustmentData={selectInterestCollection}
              onTransactionSuccess={handleTransactionSuccess}
            />
          </>
        )}
      </Box>
    </React.Fragment>
  );
};

export default InterestCollection;

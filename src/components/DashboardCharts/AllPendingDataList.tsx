import { useEffect, useState } from "react";
import { Box, Typography, useTheme } from "@mui/material";
import ReceiptTable from "components/Table/TanstackTable";
import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { useGetAllPendingData } from "services/Dashboard/DashboadServices";
import DateFormatter from "utils/DateFormatter";
import DateField from "components/DateFilter/DateField";
import RoundedButton from "components/Button/Button";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import dayjs from "dayjs";
import DropdownWithIcon from "components/Button/DropDown";
import { Empty } from "antd";
import { Link } from "react-router-dom";
import { pathFinder } from "utils/pathFinder";
import { useGlobalStore } from "store/GlobalStore";

type AllPendingDataListType = {
 name: string;
 date: string;
 count: number;
 amount: string;
};



const schema = yup
  .object({
    startDate: yup.object().required(),
    endDate: yup.object().required(),
  })
  .required();

const AllPendingDataList = () => {
  const theme = useTheme();
  const { control, handleSubmit } = useForm({
    defaultValues: {
        startDate: dayjs(),
        endDate: dayjs(),
     },
    resolver: yupResolver(schema),
    });
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchData, setSearchData] = useState({
    from_date: "",
    to_date: "",
  });
  const [portalType, setPortalType] = useState<string>("accounting");

  const schemeType = useGlobalStore((state) => state.schemeType);
  
  const { data: AllPendingDataList } = useGetAllPendingData(
    pagination.pageIndex + 1,
    pageSize,
    searchData.from_date,
    searchData.to_date,
    portalType,
  );

  const isDataAvailable =
    AllPendingDataList?.results?.length > 0;

  const totalPageCount = Math.ceil(
    AllPendingDataList?.count / pageSize
  );

  const portalOptions = [
    { value: "accounting", label: "Accounting" },
    { value: "admin", label: "Admin" },
  ];

  const handleLoad = (data) => {
    setSearchData({
      from_date: DateFormatter.format(data.startDate),
      to_date: DateFormatter.format(data.endDate),
    });
    setPagination({ pageIndex: 0, pageSize: 10 });
  };

  useEffect(() => {
    if (AllPendingDataList?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (AllPendingDataList?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [AllPendingDataList]);

   const handleChangePortalType = (e) => {
    setPortalType(e.target.value);
    setPagination({ pageIndex: 0, pageSize: 10 });
    setSearchData({from_date: "", to_date: ""});
 };

    const handleReset = () => {
        setSearchData({ from_date: "", to_date: "" });
        setPagination({ pageIndex: 0, pageSize: 10 });
        setPortalType("accounting");
        setSearchData({ from_date: "", to_date: "" });
    };

  const AllPendingDataListTableHeaders: ColumnDef<AllPendingDataListType>[] = [
    {
      header: "Name",
      accessorKey: "name",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}>   
            <Link 
              to={`/${pathFinder(data.row.original?.name)}`}
              style={{ textDecoration: "none", color: theme.palette.primary.main }}>
              {data.row.original?.name || "N/A"}
            </Link>

          </Typography>
        );
      },
    },
    {
      header: "Transaction Date",
      accessorKey: "date",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {data.row.original?.date?.split("T")[0] || "N/A"}
          </Typography>
        );
      },
    },
    {
      header: "Amount",
      accessorKey: "amount",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}
          >
            {Number(data.row.original?.amount).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </Typography>
        );
      },
    },
    {
      header: "Count",
      accessorKey: "count",
      cell: (data) => {
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "center" }}
          >
            {data.row.original?.count ?? "N/A"}
          </Typography>
        );
      },
    },
  ];
  return (
    <>
        <Box
          sx={{
            mt: 2,
            border: "2px solid #D4D4D4",
            borderRadius: "15px",
            p: 2,
          }}
        >
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 500,
            }}
          >
            Pending Transaction List
          </Typography>
   
        {schemeType === "open_ended" && (
          <DropdownWithIcon
            options={portalOptions}
            value={portalType}
            onChange={handleChangePortalType}
           />
        )}

           <Box component="form" onSubmit={handleSubmit(handleLoad)}>
            
            <Box sx={{ display: "flex", gap: 1, alignItems: "center", my: 2 }}>
              <DateField
                control={control}
                dateLabel1="Date (From)"
                dateLabel2="Date (To)"
              />
              <Box sx={{ mt: 2 }}>
                <RoundedButton title1="Load" />
              </Box>
            </Box>
          </Box>
         { isDataAvailable ? (
          <Box sx={{ }}>
            <ReceiptTable
              columns={AllPendingDataListTableHeaders}
              data={AllPendingDataList?.results ?? []}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
            />
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "200px",
              flexDirection: "column",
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
    </>
  );
};

export default AllPendingDataList;

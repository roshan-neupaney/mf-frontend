import { useEffect, useState } from "react";
import { Box, Typography, useTheme } from "@mui/material";
import ReceiptTable from "components/Table/TanstackTable";
import { ColumnDef, PaginationState } from "@tanstack/react-table";
import { useGetAllPendingData } from "services/Dashboard/DashboadServices";
// import { Empty } from "antd";

type AllPendingDataListType = {
 name: string;
 date: string;
 count: number;
 amount: string;
};


const AdminPendingTrxns = () => {
  const theme = useTheme();
  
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

  const { data: AllPendingDataList } = useGetAllPendingData(
    pagination.pageIndex + 1,
    pageSize,
    searchData.from_date,
    searchData.to_date,
    'admin',
  );

  const isDataAvailable =
    AllPendingDataList?.results?.length > 0;

  const totalPageCount = Math.ceil(
    AllPendingDataList?.count / pageSize
  );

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

  const AllPendingDataListTableHeaders: ColumnDef<AllPendingDataListType>[] = [
    {
      header: "Name",
      accessorKey: "name",
      cell: (data) => {
       
        return (
          <Typography
            sx={{ fontSize: "14px", fontWeight: 400, textAlign: "left" }}>           
            {data.row.original?.name || "N/A"}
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
         { isDataAvailable ? (
          <>
          <Typography
            sx={{
              fontSize: "18px",
              mb: 2,
              fontWeight: 500,
              textDecoration: "underline",
              textUnderlineOffset: "4px",
              textDecorationColor: theme.palette.primary.main,
            }}
          >
            Pending Transaction List
          </Typography>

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
          </>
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
              {/* <Empty
                imageStyle={{ height: 150, width: 150 }}
                description="No Pending Transaction"
              /> */}
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: 500,
                  color: theme.palette.text.secondary,
                }}
              >
                There is no Transaction for this Date. 
              </Typography>
              
            </Box>
        )}
        </Box>
    </>
  );
};

export default AdminPendingTrxns;

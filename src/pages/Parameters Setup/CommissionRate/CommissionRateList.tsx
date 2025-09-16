import { useEffect, useState } from "react";
import { Empty } from "antd";
import { PaginationState } from "@tanstack/react-table";
import { Box, TextField, Typography } from "@mui/material";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import { CommissionRateTableColumns } from "constants/CommissionData/CommissionTableHeader";

import {
  useGetCommissionRateList,
  useGetBrokerChargeCommissionRate,
  usePatchBrokerChargeCommissionRate,
} from "services/CommissionRate/CommissionRate";
import ExportButton from "components/Button/ExportButton";

const CommissionRateList = () => {
  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [BrokerCharge, setBrokerCharge] = useState<number>();
  const [changeRate, setChangeRate] = useState<boolean>(false);
  const [errorsbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successabarOpen, setSuccessbarOpen] = useState<boolean>(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: CommissionRateData } = useGetCommissionRateList(
    pagination.pageIndex + 1,
    pageSize
  );
  const { data: BrokerChargeData } = useGetBrokerChargeCommissionRate();
  const { mutate: patchCommissionRateData } =
    usePatchBrokerChargeCommissionRate();

  const totalPageCount = Math.ceil(
    CommissionRateData?.responseData?.count / pageSize
  );

  const handleChangeCommissionRate = (e) => {
    setChangeRate(true);
    setBrokerCharge(Number(e.target.value));
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    const payload = {
      min_commission_amt: BrokerCharge,
    };
    patchCommissionRateData(payload, {
      onSuccess: () => {
        setSuccessbarOpen(true);
      },
      onError: () => {
        setErrorbarOpen(true);
      },
    });
  };

  useEffect(() => {
    setBrokerCharge(BrokerChargeData?.responseData?.min_commission_amt ?? 10);

    if (CommissionRateData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (CommissionRateData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [CommissionRateData, BrokerChargeData]);

  return (
    <>
      <SuccessBar
        snackbarOpen={successabarOpen}
        setSnackbarOpen={setSuccessbarOpen}
        message={"Successfully Updated!"}
      />
      <ErrorBar
        snackbarOpen={errorsbarOpen}
        setSnackbarOpen={setErrorbarOpen}
        message={"Error in Updating Commission Rate!"}
      />

      <Box>
        <Box sx={{ my: 3 }}>
          <HeaderDesc title="Commission Rate List" />
        </Box>

        <Box
          sx={{
            // maxWidth: "1950px",
            // width: { xl: "165%", lg: "160%", md: "110%" },
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            gap: 2,
            mb: 1,
          }}
        >
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
          <Typography>Minimum Broker Charge Per Transaction: </Typography>
          <TextField
            id="outlined-basic"
            variant="outlined"
            size="small"
            value={BrokerCharge}
            onChange={handleChangeCommissionRate}
            sx={{ width: "10%" }}
          />
          {changeRate && (
            <RoundedButton title1="Update" onClick1={handleUpdate} />
          )}
          </Box>

          <ExportButton 
            baseURL={`/accounting/api/v1/parameters/commission-charge/?page=${pagination.pageIndex + 1}&pageSize=${pageSize}`}
            filename="CommissionRateList.csv"
          />

        </Box>

        {CommissionRateData?.responseData?.results?.length === 0 ? (
          <Box>
            <ReceiptTable data={[]} columns={CommissionRateTableColumns} />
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
            </Box>
          </Box>
        ) : (
          <Box
            sx={{
              // maxWidth: "1500px",
              // width: { xl: "130%", lg: "125%", md: "110%" },
            }}
          >
            <ReceiptTable
              columns={CommissionRateTableColumns}
              data={CommissionRateData?.responseData?.results ?? []}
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
    </>
  );
};

export default CommissionRateList;

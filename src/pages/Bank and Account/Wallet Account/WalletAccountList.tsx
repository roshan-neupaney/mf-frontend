import React, { useCallback, useEffect, useState } from "react";
import { Empty } from "antd";
import { Box } from "@mui/material";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";

import debounce from "utils/Debounce";
import SearchText from "components/Button/Search";
import ReceiptTable from "components/Table/TanstackTable";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import { WalletAccountTableHeader } from "constants/Bank Account/WalletAccountTableHeader";
import { useGetWalletAccountList } from "services/BankAccount/WalletAccountServices";

const WalletAccountList = () => {
  const { setValue, register } = useForm({});

  const [displayData, setDisplayData] = useState([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isNext, setIsNext] = useState<boolean>(false);
  const [isPrev, setIsPrev] = useState<boolean>(false);
  const [searchValue, setSearchValue] = useState<string>("");

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: walletAcccountList } = useGetWalletAccountList(
    searchValue,
    pagination.pageIndex + 1,
    pageSize
  );

  const totalPageCount: number = Math.ceil(
    walletAcccountList?.count / pageSize
  );

  useEffect(() => {
    setDisplayData(walletAcccountList?.results ?? []);
    if (walletAcccountList?.next === null) {
      setIsNext(true);
    } else {
      setIsNext(false);
    }
    if (walletAcccountList?.prev === null) {
      setIsPrev(true);
    } else {
      setIsPrev(false);
    }
  }, [walletAcccountList]);

  const debouncedSetId = useCallback(
    debounce((value) => {
      setSearchValue(value);
    }, 1000),
    [setValue]
  );

  console.log("object", searchValue);

  return (
    <React.Fragment>
      <Box sx={{ mt: 2 }}>
        <HeaderDesc title="Wallet Account List" />

        <Box
          component="form"
          sx={{
            mt: 2,
            mb: 0,
            display: "flex",
            alignItems: "end",
            justifyContent: "space-between",
          }}
        >
          <SearchText
            title="Search"
            {...register("id")}
            onChange={(e) => debouncedSetId(e.target.value)}
          />
          {/* <ExportButton
            baseURL={`/accounting/api/v1/banks/accounts?page=${
              pagination.pageIndex + 1
            }&pageSize=${pageSize}`}
            filename="BankAccountList.csv"
          /> */}
        </Box>

        {displayData?.length === 0 ? (
          <Box sx={{ mt: 2 }}>
            <ReceiptTable columns={WalletAccountTableHeader} data={[]} />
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
              mt: 2,
            }}
          >
            <ReceiptTable
              next={isNext}
              prev={isPrev}
              pagination={pagination}
              data={displayData ?? []}
              setPageSize={setPageSize}
              pageCount={totalPageCount}
              setPagination={setPagination}
              columns={WalletAccountTableHeader}
            />
          </Box>
        )}
      </Box>
    </React.Fragment>
  );
};

export default WalletAccountList;

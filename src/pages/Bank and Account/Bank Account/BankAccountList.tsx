import { useCallback, useEffect, useState } from "react";
import { Empty } from "antd";
import { Box } from "@mui/material";
import { useForm } from "react-hook-form";
import { PaginationState } from "@tanstack/react-table";

import debounce from "utils/Debounce";
import DateFormatter from "utils/DateFormatter";
import SearchText from "components/Button/Search";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ExportButton from "components/Button/ExportButton";
import ReceiptTable from "components/Table/TanstackTable";

import { BankAccountTableList } from "constants/Bank Account/BankAccountTableHeader";
import { useGetBankAccontCreatedList } from "services/BankAccount/BankAccountServices";

const BankAccountList = () => {
  const { handleSubmit, setValue, register } = useForm({});

  const [id, setId] = useState<string>("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [searchNext, setSearchNext] = useState<boolean>(false);
  const [searchPrev, setSearchPrev] = useState<boolean>(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [searchData, setSearchData] = useState({
    from_date: "",
    to_date: "",
  });

  const { data: BankAccountData } = useGetBankAccontCreatedList(
    searchData.from_date,
    searchData.to_date,
    pagination.pageIndex + 1,
    id,
    pageSize
  );

  const totalPageCount = Math.ceil(BankAccountData?.count / pageSize || 1);

  useEffect(() => {
    if (BankAccountData?.next === null) {
      setSearchNext(true);
    } else {
      setSearchNext(false);
    }
    if (BankAccountData?.previous === null) {
      setSearchPrev(true);
    } else {
      setSearchPrev(false);
    }
  }, [BankAccountData]);

  const handleLoad = (data) => {
    setId(data.id || "");
    if (data.startDate && data.endDate) {
      const fromDate = new Date(data.startDate);
      const toDate = new Date(data.endDate);

      const formattedFromDate = DateFormatter.format(fromDate.toISOString());
      const formattedToDate = DateFormatter.format(toDate.toISOString());

      setSearchData({
        from_date: formattedFromDate,
        to_date: formattedToDate,
      });
    }
  };

  const debouncedSetId = useCallback(
    debounce((value) => {
      setId(value);
    }, 1000),
    [setValue]
  );

  return (
    <Box sx={{ mt: 3 }}>
      <HeaderDesc title="Bank Account List" />

      <Box
        onSubmit={handleSubmit(handleLoad)}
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
          title="Search Bank Accounts"
          {...register("id")}
          onChange={(e) => debouncedSetId(e.target.value)}
          onClick={handleSubmit(handleLoad)}
        />
        <ExportButton
          baseURL={`/accounting/api/v1/banks/accounts?page=${
            pagination.pageIndex + 1
          }&pageSize=${pageSize}`}
          filename="BankAccountList.csv"
        />
      </Box>

      {BankAccountData?.results?.length === 0 ? (
        <Box sx={{ mt: 2 }}>
          <ReceiptTable columns={BankAccountTableList} data={[]} />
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
            columns={BankAccountTableList}
            data={BankAccountData?.results ?? []}
            pagination={pagination}
            setPagination={setPagination}
            next={searchNext}
            prev={searchPrev}
            pageCount={totalPageCount}
            setPageSize={setPageSize}
          />
        </Box>
      )}
    </Box>
  );
};

export default BankAccountList;

import React, { useEffect, useState } from "react";
import axios from "axios";
import * as yup from "yup";
import { Empty } from "antd";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import SuccessBar from "components/Snackbar/SuccessBar";
import { PaginationState } from "@tanstack/react-table";
import { Box, TextField } from "@mui/material";

import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import HeaderDesc from "components/HeaderDesc/HeaderDesc";
import ReceiptTable from "components/Table/TanstackTable";
import TypographyLabel from "components/InputLabel/TypographyLabel";
import { SectorTable } from "constants/Table Headers/SectorData/SectorDataTableHeader";

import {
  useGetSectorData,
  usePatchSectorData,
} from "services/SectorData/SectorDataServices";
import ExportButton from "components/Button/ExportButton";

interface SectorData {
  max_threshold: any;
  min_threshold: any;
  name: string;
  code: string;
}

const schema = yup.object().shape({
  code: yup.string().required("Sector Id is required"),
  name: yup.string().required("Sector Name is required"),
  min_threshold: yup.string().optional().nullable(),
  max_threshold: yup.string().optional().nullable(),
});

export default function InvestmentSector() {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      code: "",
      min_threshold: "",
      max_threshold: "",
    },
  });

  const [next, setNext] = useState<boolean>(false);
  const [prev, setPrev] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(10);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorBarOpen, setErrorBarOpen] = useState<boolean>(false);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const { data: SectorData } = useGetSectorData(
    pagination.pageIndex + 1,
    pageSize
  );
  const { mutate: SectorDataAdded, isPending } = usePatchSectorData();

  const totalPageCount = Math.ceil(SectorData?.responseData?.count / pageSize);

  useEffect(() => {
    if (SectorData?.responseData?.next === null) {
      setNext(true);
    } else {
      setNext(false);
    }
    if (SectorData?.responseData?.previous === null) {
      setPrev(true);
    } else {
      setPrev(false);
    }
  }, [SectorData]);

  const handleAddSector = (data: SectorData) => {
    const tempData = {
      name: data?.name,
      code: data?.code,
      min_threshold: data?.min_threshold,
      max_threshold: data?.max_threshold,
    };

    SectorDataAdded(tempData, {
      onSuccess: () => {
        setSnackbarOpen(true);
        reset();
        setValue("name", "");
        setValue("code", "");
        setValue("min_threshold", "");
        setValue("max_threshold", "");
      },
      onError: (error) => {
        setErrorBarOpen(true);
        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data.code
              ? error.response.data.code[0]
              : "Error in submitting data!"
          );
        } else {
          setErrorMessage("Error in submitting data!");
          console.error(error);
        }
      },
    });
  };

  const handleResetButton = () => {
    setValue("name", "");
    setValue("code", "");
  };

  return (
    <>
      <SuccessBar
        snackbarOpen={snackbarOpen}
        message={"Sector Created Successfully!"}
        setSnackbarOpen={setSnackbarOpen}
      />

      <ErrorBar
        snackbarOpen={errorBarOpen}
        message={errorMessage}
        setSnackbarOpen={setErrorBarOpen}
      />

      <Box
        component="form"
        onSubmit={handleSubmit(handleAddSector)}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0,
        }}
      >
        <Box>
          <TypographyLabel title={"Sector ID"} />
          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                placeholder="Enter Sector ID"
                error={Boolean(errors.code)}
                helperText={errors?.code?.message}
              />
            )}
          />
        </Box>
        <Box sx={{ my: 1 }}>
          <TypographyLabel title={"Sector Name"} />
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                size="small"
                placeholder="Enter Sector Name"
                error={Boolean(errors.name)}
                helperText={errors?.name?.message}
              />
            )}
          />
        </Box>

        <Box>
          <RoundedButton
            title1="Add Sector"
            onClick1={handleSubmit(handleAddSector)}
            loading={isPending}
            title2="Reset"
            onClick2={handleResetButton}
          />
        </Box>
      </Box>

      <Box sx={{ 
        mt: 4, 
        display: "flex", justifyContent: "space-between", alignItems: "end",
        width: "50%", 
      }}>
        <HeaderDesc title={"Investment Sector List"} />
          <ExportButton
            baseURL={`/accounting/api/v1/parameters/sectors/?page=${pagination.pageIndex + 1}&per_page=${pageSize}`}
            filename="SectorList.csv"
          />
      </Box>

        {SectorData?.responseData?.results.length === 0 ? (
          <Box sx={{
            width: "100%",
          }}>
            <ReceiptTable columns={SectorTable} data={[]} />
            <Box
              sx={{
                display: "flex",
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
              mt: 1,
               width: "50%", 
            }}
          >
          
            <ReceiptTable
              columns={SectorTable}
              data={SectorData?.responseData?.results ?? []}
              pagination={pagination}
              setPagination={setPagination}
              next={next}
              prev={prev}
              pageCount={totalPageCount}
              setPageSize={setPageSize}
            />
          </Box>
        )}
    </>
  );
}

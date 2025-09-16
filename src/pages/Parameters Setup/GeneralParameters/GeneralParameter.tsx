import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import * as yup from "yup";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  Box,
  MenuItem,
  Select,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";

import TypographyLabel, {
  TypographyLabelEdit,
} from "components/InputLabel/TypographyLabel";
import DateFormatter from "utils/DateFormatter";
import ErrorBar from "components/Snackbar/ErrorBar";
import RoundedButton from "components/Button/Button";
import SuccessBar from "components/Snackbar/SuccessBar";
import FiscalYearDateField from "./FiscalYearDateField";
import RadioYesNo from "components/RadioButtons/RadioYesNo";
import { useGetMutualFundSetupList } from "services/MutualFundSetup/MutualFundSetupServices";

import {
  usePatchGeneralParameter,
  useGetGeneralParameterList,
} from "services/GeneralParameters/GeneralParametersService";

const validationSchema = yup.object().shape({
  startDate: yup.object().required(),
  endDate: yup.object().required(),

  par_value: yup
    .number()
    .typeError("Mutual Fund Face Value must be a number")
    .min(0, "Mutual Fund Face Value cannot be negative")
    .required("Mutual Fund Face Value is required"),

  radio_yes_no: yup.string(),
  // .required("Selection is required"),
  pick_redemption_method: yup.string(),
  // .required("Redemption Method is required"),

  up_to_6_months: yup.string(),
  // .number()
  // .typeError("Up to 6 Months must be a number")
  // .min(0, "Up to 6 Months cannot be negative")
  // .required("Up to 6 Months is required"),

  six_to_12_months: yup.string(),
  // .number()
  // .typeError("6 to 12 Months must be a number")
  // .min(0, "6 to 12 Months cannot be negative")
  // .required("6 to 12 Months is required"),

  twelve_to_18_months: yup.string(),
  // .number()
  // .typeError("12 to 18 Months must be a number")
  // .min(0, "12 to 18 Months cannot be negative")
  // .required("12 to 18 Months is required"),

  eighteen_to_24_months: yup.string(),
  // .number()
  // .typeError("18 to 24 Months must be a number")
  // .min(0, "18 to 24 Months cannot be negative")
  // .required("18 to 24 Months is required"),

  above_24_months: yup.string(),
  // .number()
  // .typeError("Above 24 Months must be a number")
  // .min(0, "Above 24 Months cannot be negative")
  // .required("Above 24 Months is required"),

  entry_load_value: yup.string(),
  // .number()
  // .typeError("Entry Load must be a number")
  // .min(0, "Entry Load cannot be negative")
  // .required("Entry Load is required"),

  dp_charge: yup.string(),
  // .number()
  // .typeError("Depository Participants must be a number")
  // .min(0, "Depository Participants cannot be negative")
  // .required("Depository Participants is required"),

  dp_charge_listed_securities: yup.string(),
  // .number()
  // .typeError("Depository Participants must be a number")
  // .min(0, "Depository Participants cannot be negative")
  // .required("Depository Participants is required"),

  resident_institution: yup.string(),
  // .number()
  // .typeError("For Resident Institution must be a number")
  // .min(0, "For Resident Institution cannot be negative")
  // .required("For Resident Institution is required"),

  others: yup.string(),
  // .number()
  // .typeError("For Others must be a number")
  // .min(0, "For Others cannot be negative")
  // .required("For Others is required"),

  holding_period_less_365: yup.string(),
  // .number()
  // .typeError("For holding period < 365 Days must be a number")
  // .min(0, "For holding period < 365 Days cannot be negative")
  // .required("For holding period < 365 Days is required"),

  holding_period_more_365: yup.string(),
  // .number()
  // .typeError("For holding period > 365 Days must be a number")
  // .min(0, "For holding period > 365 Days cannot be negative")
  // .required("For holding period > 365 Days is required"),

  capital_gain_tax_for_mutual_funds: yup.string(),
  // .number()
  // .typeError("Capital Gain Tax for Mutual Funds must be a number")
  // .min(0, "Capital Gain Tax for Mutual Funds cannot be negative")
  // .required("Capital Gain Tax for Mutual Funds is required"),

  dividend_income_tax: yup.string(),
  // .number()
  // .typeError("Interest and Dividend Income Tax must be a number")
  // .min(0, "Interest and Dividend Income Tax cannot be negative")
  // .required("Interest and Dividend Income Tax is required"),

  interest_income_tax: yup.string(),
  // .number()
  // .typeError("Interest Income Tax must be a number")
  // .min(0, "Interest Income Tax cannot be negative")
  // .required("Interest Income Tax is required"),

  dividend_payment_tax_individuals: yup
    // .string(),
    .number()
    .typeError("Dividend Payment Tax for Individuals must be a number")
    .min(0, "Dividend Payment Tax for Individuals cannot be negative")
    .required("Dividend Payment Tax for Individuals is required"),

  dividend_payment_tax_institutions: yup
    // .string(),
    .number()
    .typeError("Dividend Payment Tax for Institutions must be a number")
    .min(0, "Dividend Payment Tax for Institutions cannot be negative")
    .required("Dividend Payment Tax for Institutions is required"),

  wacc_radio_yes_no: yup
    .string()
    .required("WACC Parameters Selection is required"),

  wind_fall_gain_percentage: yup
    .string(),
  wind_fall_gain_tax_percentage: yup
    .string(),
  sip_amount: yup
    // .string(),
    .number()
    .typeError("Minimum SIP Amount must be a number")
    .min(500, "Minimum SIP Amount should be 500")
    .max(1000, "Maximum SIP Amount can be 1000")
    .required("Minimum SIP Amount is required"),

});

export default function GeneralParameters() {
  const theme = useTheme();
  const fiscalYear = localStorage.getItem("fiscal_year");

  const { data: mutualFundSetupData } = useGetMutualFundSetupList(1, 10);

  const isOpenEndedScheme =
    mutualFundSetupData?.responseData?.results?.[0]?.scheme_type ||
    "open_ended" === "open_ended";

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      startDate: dayjs(),
      endDate: dayjs(),
    },
  });

  const [errorMessage, setErrorMessage] = useState<string>("");
  const [errorbarOpen, setErrorbarOpen] = useState<boolean>(false);
  const [successbarOpen, setSuccessbarOpen] = useState<boolean>(false);

  const { data: initialData } = useGetGeneralParameterList();
  const { mutate: updateParameters, isPending } = usePatchGeneralParameter();

  useEffect(() => {
    if (initialData) {
      const responseData = initialData && initialData?.responseData;

      // set fiscal year
      const responseStartDate =
        initialData?.responseData?.fiscal_year[0]?.start_date ?? dayjs();
      const formattedResponseStartDate = dayjs(responseStartDate);

      setValue("startDate", formattedResponseStartDate ?? dayjs());
      setValue(
        "endDate",
        dayjs(initialData?.responseData?.fiscal_year[0]?.end_date ?? dayjs())
      );

      // set par value
      setValue(
        "par_value",
        initialData?.responseData?.par_values[0]?.value ?? ""
      );
      setValue(
        "radio_yes_no",
        initialData?.responseData?.redemption_method[0]?.enable_redeem ?? ""
      );
      setValue(
        "wacc_radio_yes_no",
        initialData?.responseData?.include_charges_in_wacc ?? ""
      );
      setValue(
        "pick_redemption_method",
        initialData?.responseData?.redemption_method[0]?.redeem_method ?? ""
      );
      setValue(
        "sip_amount",
        initialData?.responseData?.sip_amount ?? ""
      );

      // Set exit loads
      const exitLoadMap = {
        up_to_6_months: "up_to_6_months",
        "6_to_12_months": "six_to_12_months",
        "12_to_18_months": "twelve_to_18_months",
        "18_to_24_months": "eighteen_to_24_months",
        above_24_months: "above_24_months",
      };
      responseData.exit_load.forEach((exitLoad) => {
        const fieldName = exitLoadMap[exitLoad.months_range];
        if (fieldName) {
          setValue(fieldName, exitLoad.exit_load_percentage ?? "");
        }
      });

      // set Entry Load
      const entryLoadMap = {
        month_range: "entry_load_value",
      };
      responseData.entry_load.forEach((entryLoad) => {
        const fieldName = entryLoadMap[entryLoad.month_range];
        if (fieldName) {
          setValue(fieldName, entryLoad.entry_load_percentage ?? "");
        }
      });

      // Set depository participants charges
      const DP_ChargeMap = {
        dp_charge: "dp_charge",
        dp_charge_listed_securities: "dp_charge_listed_securities",
      };
      responseData.dp_charge.forEach((dpCharge) => {
        const fieldName = DP_ChargeMap[dpCharge.name];
        if (fieldName) {
          setValue(fieldName, dpCharge.dp_charge.toString());
        }
      });

      // Set adjustment rates
      setValue("wind_fall_gain_percentage",
        responseData?.adjustment_rates?.wind_fall_gain_percentage ?? ""
      );
      setValue("wind_fall_gain_tax_percentage",
        responseData?.adjustment_rates?.wind_fall_gain_tax_percentage ?? ""
      );
     

      // Set capital gain taxes
      const capitalGainTaxMap = {
        "Set Capital Gain Tax for Individuals for holding period < 365 Days":
          "holding_period_less_365",
        "Set Capital Gain Tax for Individuals for holding period > 365 Days":
          "holding_period_more_365",
        "Set Capital Gain Tax for Others": "others",
        "Set Capital Gain Tax": "resident_institution",
      };
      responseData.capital_gain_tax.forEach((tax) => {
        const fieldName = capitalGainTaxMap[tax.capital_gain_name];
        if (fieldName) {
          setValue(fieldName, tax.cgt_percentage ?? "");
        }
      });

      // Set other taxes
      const otherTaxesMap = {
        capital_gain_tax_for_mutual_funds: "capital_gain_tax_for_mutual_funds",
        dividend_income_tax: "dividend_income_tax",
        interest_income_tax: "interest_income_tax",
        // "dividend_expenses_tax": "dividend_expenses_tax"
        dividend_payment_tax_individuals: "dividend_payment_tax_individuals",
        dividend_payment_tax_institutions: "dividend_payment_tax_institutions",
      };
      responseData.other_taxes.forEach((tax) => {
        const fieldName = otherTaxesMap[tax.tax_name];
        if (fieldName) {
          setValue(fieldName, tax.tax_percentage ?? "");
        }
      });
    }
  }, [initialData, setValue]);

  const handleSetParameters = (data) => {
    const payload = {
      fiscal_year: {
        start_date: DateFormatter.format(data.startDate),
        end_date: DateFormatter.format(data.endDate),
      },
      redemption_method: {
        enable_redeem: data.radio_yes_no === "true" ? true : false,
        redeem_method: data.pick_redemption_method,
      },

      entry_load: {
        month_range: data.entry_load_value,
      },

      dp_charge: {
        dp_charge: data.dp_charge,
        dp_charge_listed_securities: data.dp_charge_listed_securities,
      },

      adjustment_rates: {
            wind_fall_gain_percentage: data?.wind_fall_gain_percentage,
            wind_fall_gain_tax_percentage: data?.wind_fall_gain_tax_percentage
      },

      exit_load: {
        up_to_6_months: data.up_to_6_months,
        "6_to_12_months": data.six_to_12_months,
        "12_to_18_months": data.twelve_to_18_months,
        "18_to_24_months": data.eighteen_to_24_months,
        above_24_months: data.above_24_months,
      },

      other_taxes: {
        capital_gain_tax_for_mutual_funds:
          data.capital_gain_tax_for_mutual_funds,
        interest_income_tax: data.interest_income_tax,
        dividend_income_tax: data.dividend_income_tax,
        dividend_payment_tax_individuals: data.dividend_payment_tax_individuals,
        dividend_payment_tax_institutions:
          data.dividend_payment_tax_institutions,
      },

      capital_gain_tax: [
        {
          capital_gain_name:
            "Set Capital Gain Tax for Individuals for holding period < 365 Days",
          cgt_type: "individual",
          cgt_percentage: data.holding_period_less_365,
        },
        {
          capital_gain_name: "Set Capital Gain Tax",
          cgt_type: "institution",
          cgt_percentage: data.resident_institution,
        },
        {
          capital_gain_name: "Set Capital Gain Tax for Others",
          cgt_type: "Others",
          cgt_percentage: data.others,
        },
        {
          capital_gain_name:
            "Set Capital Gain Tax for Individuals for holding period > 365 Days",
          cgt_type: "individual",
          cgt_percentage: data.holding_period_more_365,
        },
      ],
      par_values: [
        {
          value: data.par_value,
        },
      ],
      include_charges_in_wacc: data.wacc_radio_yes_no === "true" ? true : false,
      sip_amount: data?.sip_amount || "0",
    };

    updateParameters(payload, {
      onSuccess: () => {
        setSuccessbarOpen(true);
      },
      onError: (error: any) => {
        setErrorMessage(
          error.response.data.non_field_errors
            ? error.response.data.non_field_errors
            : error.response.data.end_date
            ? error.response.data.end_date
            : error.response.data.adjustment_rates?.wind_fall_gain_percentage?.[0]
            ? `Wind Fall Gain Percentage: ${error.response.data.adjustment_rates?.wind_fall_gain_percentage}`
            : error.response.data.adjustment_rates?.wind_fall_gain_tax_percentage?.[0]
            ? `Wind Fall Gain Tax Percentage: ${error.response.data.adjustment_rates?.wind_fall_gain_tax_percentage}`
            : "Error in updating parameters!!");
        setErrorbarOpen(true);
      },
    });
  };

  return (
    <React.Fragment>
      <SuccessBar
        setSnackbarOpen={setSuccessbarOpen}
        snackbarOpen={successbarOpen}
        message="Parameters Updated Successfully"
      />

      <ErrorBar
        setSnackbarOpen={setErrorbarOpen}
        snackbarOpen={errorbarOpen}
        message={errorMessage}
      />

      <Box component="form" onSubmit={handleSubmit(handleSetParameters)}>
        <Box sx={{ width: "50px", marginBottom: "5px", mt: 2 }}>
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
            Fiscal Year
          </Typography>
        </Box>

        <Box sx={{ width: "50%" }}>
          <FiscalYearDateField
            control={control}
            startDateLabel="Start Date"
            endDateLabel="End Date"
            isFiscalYear={!!fiscalYear}
          />
        </Box>

        <Box sx={{ width: "50px", mt: 2 }}>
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
            Mutual Fund Parameters
          </Typography>
        </Box>
        <Box sx={{ width: "50%", mt: "5px", mb: 2 }}>
          <TypographyLabel title={"Mutual Fund Face Value (Rs)"} />
          <Controller
            name="par_value"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                size="small"
                placeholder="10"
                error={!!errors.par_value}
                helperText={errors.par_value?.message}
              />
            )}
          />
        </Box>

        {isOpenEndedScheme && (
          <>
            <Box sx={{ width: "50px", marginBottom: "5px" }}>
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
                {" "}
                Redemption Method{" "}
              </Typography>
            </Box>
            <Box>
              <Box>
                <TypographyLabel title="Let the shareholders pick their preferred redemption method" />
                <Controller
                  name="radio_yes_no"
                  defaultValue=""
                  control={control}
                  render={({ field }) => <RadioYesNo {...field} />}
                />
                {errors.radio_yes_no && (
                  <Typography
                    color="error"
                    sx={{
                      fontSize: "12px",
                    }}
                  >
                    {errors.radio_yes_no.message}
                  </Typography>
                )}
              </Box>
            </Box>
            <Box sx={{ width: "50%" }}>
              <TypographyLabel title={"Pick Redemption Method"} />
              <Controller
                name="pick_redemption_method"
                defaultValue="wacc"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    size="small"
                    fullWidth
                    error={!!errors.pick_redemption_method}
                  >
                    <MenuItem value="wacc">WACC</MenuItem>
                    <MenuItem value="fifo">FIFO</MenuItem>
                    <MenuItem value="lifo">LIFO</MenuItem>
                  </Select>
                )}
              />
              {errors.pick_redemption_method && (
                <Typography
                  color="error"
                  sx={{
                    fontSize: "12px",
                  }}
                >
                  {errors.pick_redemption_method.message}
                </Typography>
              )}
            </Box>
          </>
        )}
         
        {isOpenEndedScheme && (
          <>
            <Box sx={{ width: "50px", marginTop: "10px" }}>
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
                Minimum SIP Amount (In Rs)
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ width: "50%", marginTop: "10px" }}>
                <Controller
                  name="sip_amount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="500"
                      error={!!errors.sip_amount}
                      helperText={errors.sip_amount?.message}
                    />
                  )}
                />
              </Box>
            </Box>
          </>
        )}


        {isOpenEndedScheme && (
          <>
            <Box sx={{ width: "50px", marginTop: "10px" }}>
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
                Entry Load (In %)
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ width: "50%", marginTop: "10px" }}>
                <Controller
                  name="entry_load_value"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="0"
                      error={!!errors.entry_load_value}
                      helperText={errors.entry_load_value?.message}
                    />
                  )}
                />
              </Box>
            </Box>
          </>
        )}

        {isOpenEndedScheme && (
          <>
            <Box sx={{ width: "50px", marginTop: "15px" }}>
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
                Exit Load (In %)
              </Typography>
            </Box>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ width: "50%", marginTop: "10px" }}>
                <TypographyLabel title={"Up to 6 Months"} />
                <Controller
                  name="up_to_6_months"
                  defaultValue={
                    initialData?.responseData.exit_load.exit_load_percentage
                  }
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="1.5"
                      error={!!errors.up_to_6_months}
                      helperText={errors.up_to_6_months?.message}
                    />
                  )}
                />
              </Box>
              <Box sx={{ width: "50%", marginTop: "10px" }}>
                <TypographyLabel title={"6 to 12 Months"} />
                <Controller
                  name="six_to_12_months"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="1.25"
                      error={!!errors.six_to_12_months}
                      helperText={errors.six_to_12_months?.message}
                    />
                  )}
                />
              </Box>
              <Box sx={{ width: "50%", marginTop: "10px" }}>
                <TypographyLabel title={"12 to 18 Months"} />
                <Controller
                  name="twelve_to_18_months"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="1"
                      error={!!errors.twelve_to_18_months}
                      helperText={errors.twelve_to_18_months?.message}
                    />
                  )}
                />
              </Box>
            </Box>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Box sx={{ width: "50%", marginTop: "15px" }}>
                <TypographyLabel title={"18 to 24 Months"} />
                <Controller
                  name="eighteen_to_24_months"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="0.75"
                      error={!!errors.eighteen_to_24_months}
                      helperText={errors.eighteen_to_24_months?.message}
                    />
                  )}
                />
              </Box>
              <Box sx={{ width: "50%", marginTop: "15px" }}>
                <TypographyLabel title={"Above 24 Months"} />
                <Controller
                  name="above_24_months"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="0"
                      error={!!errors.above_24_months}
                      helperText={errors.above_24_months?.message}
                    />
                  )}
                />
              </Box>
            </Box>
          </>
        )}

        <Box sx={{ width: "50px", marginTop: "15px" }}>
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
            Depository Participants
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 2 }}>
          {isOpenEndedScheme && (
            <Box sx={{ width: "50%", marginTop: "10px" }}>
              <TypographyLabel
                title={"DP Fee For SIP / Unit Purchase ( NPR )"}
              />
              <Controller
                name="dp_charge"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="5"
                    error={!!errors.dp_charge}
                    helperText={errors.dp_charge?.message}
                  />
                )}
              />
            </Box>
          )}

          <Box sx={{ width: "50%", marginTop: "10px" }}>
            <TypographyLabel title={"DP Fee For Listed Securities ( NPR )"} />
            <Controller
              name="dp_charge_listed_securities"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="25"
                  error={!!errors.dp_charge_listed_securities}
                  helperText={errors.dp_charge_listed_securities?.message}
                />
              )}
            />
          </Box>
        </Box>


        <Box sx={{ width: "50px", marginTop: "15px" }}>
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
            Purchase and Sale CloseOut
          </Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 2 }}>
            <Box sx={{ width: "50%", marginTop: "10px" }}>
              <TypographyLabel
                title={"Wind-fall Gain ( % )"}
              />
              <Controller
                name="wind_fall_gain_percentage"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="20"
                    error={!!errors.wind_fall_gain_percentage}
                    helperText={errors.wind_fall_gain_percentage?.message}
                  />
                )}
              />
            </Box>

          <Box sx={{ width: "50%", marginTop: "10px" }}>
            <TypographyLabel title={"Wind-fall Gain Tax ( % )"} />
            <Controller
              name="wind_fall_gain_tax_percentage"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  placeholder="25"
                  error={!!errors.wind_fall_gain_tax_percentage}
                  helperText={errors.wind_fall_gain_tax_percentage?.message}
                />
              )}
            />
          </Box>
        </Box>

        {isOpenEndedScheme && (
          <>
            <Box sx={{ width: "50px", marginTop: "15px" }}>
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
                {" "}
                Capital Gain Tax (In %)
              </Typography>
            </Box>
            <Box>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: "50%", marginTop: "10px" }}>
                  <Typography sx={{ fontSize: "16px", fontWeight: 600 }}>
                    For Resident Natural Person
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: "50%", marginTop: "2px" }}>
                  <TypographyLabelEdit
                    titles={[
                      "Set Capital Gain Tax of Individuals for",
                      "Holding period < 365 Days",
                    ]}
                  />
                  <Controller
                    name="holding_period_less_365"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="7.5"
                        error={!!errors.holding_period_less_365}
                        helperText={errors.holding_period_less_365?.message}
                      />
                    )}
                  />
                </Box>

                <Box sx={{ width: "50%", marginTop: "2px" }}>
                  <TypographyLabelEdit
                    titles={[
                      "Set Capital Gain Tax for Individuals for",
                      "Holding period > 365 Days",
                    ]}
                  />
                  <Controller
                    name="holding_period_more_365"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="5"
                        error={!!errors.holding_period_more_365}
                        helperText={errors.holding_period_more_365?.message}
                      />
                    )}
                  />
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
                <Box sx={{ width: "50%", marginTop: "10px" }}>
                  <Typography sx={{ fontSize: "16px", fontWeight: 600 }}>
                    For Resident Institution
                  </Typography>
                </Box>

                <Box sx={{ width: "50%", marginTop: "10px" }}>
                  <Typography sx={{ fontSize: "16px", fontWeight: 600 }}>
                    For Others (Non-Resident)
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", gap: 2 }}>
                <Box sx={{ width: "50%", marginTop: "2px" }}>
                  <TypographyLabelEdit titles={["Set Capital Gain Tax"]} />
                  <Controller
                    name="resident_institution"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="10"
                        error={!!errors.resident_institution}
                        helperText={errors.resident_institution?.message}
                      />
                    )}
                  />
                </Box>
                <Box sx={{ width: "50%", marginTop: "2px" }}>
                  <TypographyLabelEdit titles={["Set Capital Gain Tax"]} />
                  <Controller
                    name="others"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        placeholder="15"
                        error={!!errors.others}
                        helperText={errors.others?.message}
                      />
                    )}
                  />
                </Box>
              </Box>
            </Box>
          </>
        )}

        <Box sx={{ width: "50px", marginTop: "15px" }}>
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
            {" "}
            Other Taxes (In %)
          </Typography>
        </Box>
        <Box sx={{ display: "grid", gap: 2 }}>
          {isOpenEndedScheme && (
            <>
              <Box sx={{ width: "50%", marginTop: "5px" }}>
                <TypographyLabel title={"Capital Gain Tax for Mutual Funds"} />
                <Controller
                  name="capital_gain_tax_for_mutual_funds"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="0"
                      error={!!errors.capital_gain_tax_for_mutual_funds}
                      helperText={
                        errors.capital_gain_tax_for_mutual_funds?.message
                      }
                    />
                  )}
                />
              </Box>
              <Box sx={{ width: "50%", marginTop: "15px" }}>
                <TypographyLabel
                  title={"Dividend Income Tax for Mutual Funds"}
                />
                <Controller
                  name="dividend_income_tax"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="0"
                      error={!!errors.dividend_income_tax}
                      helperText={errors.dividend_income_tax?.message}
                    />
                  )}
                />
              </Box>
              <Box sx={{ width: "50%", marginTop: "15px" }}>
                <TypographyLabel
                  title={"Interest Income Tax for Mutual Funds"}
                />
                <Controller
                  name="interest_income_tax"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      placeholder="0"
                      error={!!errors.interest_income_tax}
                      helperText={errors.interest_income_tax?.message}
                    />
                  )}
                />
              </Box>
            </>
          )}

          <Box sx={{ display: "flex", gap: 2 }}>
            <Box sx={{ width: "50%", marginTop: "15px" }}>
              <TypographyLabel title={"Dividend Payment Tax for Individuals"} />
              <Controller
                name="dividend_payment_tax_individuals"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="5"
                    error={!!errors.dividend_payment_tax_individuals}
                    helperText={
                      errors.dividend_payment_tax_individuals?.message
                    }
                  />
                )}
              />
            </Box>
            <Box sx={{ width: "50%", marginTop: "15px" }}>
              <TypographyLabel
                title={"Dividend Payment Tax for Institutions"}
              />
              <Controller
                name="dividend_payment_tax_institutions"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    placeholder="15"
                    error={!!errors.dividend_payment_tax_institutions}
                    helperText={
                      errors.dividend_payment_tax_institutions?.message
                    }
                  />
                )}
              />
            </Box>
          </Box>
        </Box>

        <Box sx={{ my: 2 }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 600,
              mb: 0.5,
              lineHeight: "19px",
              color: "#212121",
              textAlign: "center",
              width: "max-content",
              borderBottom: `1px solid ${theme.palette.secondary.main}`,
            }}
          >
            WACC Parameters
          </Typography>
          <TypographyLabel title="Include fees and commissions in WACC Calculation" />
          <Controller
            name="wacc_radio_yes_no"
            defaultValue=""
            control={control}
            render={({ field }) => <RadioYesNo {...field} />}
          />
          {errors.wacc_radio_yes_no && (
            <Typography
              color="error"
              sx={{
                fontSize: "12px",
              }}
            >
              {errors.wacc_radio_yes_no.message}
            </Typography>
          )}
        </Box>

        <Box>
          <RoundedButton
            title1="Set Parameters"
            loading={isPending}
            disable={!!fiscalYear}
          />
        </Box>
      </Box>
    </React.Fragment>
  );
}

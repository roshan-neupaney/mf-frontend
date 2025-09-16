import React, { useEffect, useState } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  Collapse,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  TextField,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useForm } from "react-hook-form";
import SuccessBar from "components/Snackbar/SuccessBar";
import ErrorBar from "components/Snackbar/ErrorBar";
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  Edit,
  Save,
} from "@mui/icons-material";
import axios from "axios";
import TuneIcon from "@mui/icons-material/Tune";
import RoundedButton from "components/Button/Button";
import DownloadButton from "components/Button/DownloadExcel";
import {
  useGetInvestmentStatusData,
  usePostInvestmentStatus,
} from "services/InvestmentStatus/InvestmentStatusServices";

interface Category {
  id: number;
  thresh_name: string;
  key: string;
  min_value: number;
  max_value: number;
  code: string;
  subData: SubData[];
}

interface SubData {
  sector_name: string;
  min_value: number;
  max_value: number;
  code?: string;
}

export default function ThresholdSetup() {
  const theme = useTheme();

  const { reset } = useForm({
    defaultValues: {
      name: "",
      code: "",
      min_threshold: "",
      max_threshold: "",
    },
  });

  const [editMode, setEditMode] = useState({});
  const [view, setView] = useState("Summary View");
  const [expandedRows, setExpandedRows] = useState({});
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [errorBarOpen, setErrorBarOpen] = useState<boolean>(false);
  const [isDropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [editingIndex, setEditingIndex] = useState<{
    categoryKey: string;
    subIndex: number;
  } | null>(null);
  const [editedData, setEditedData] = useState<SubData>({
    sector_name: "",
    min_value: 0,
    max_value: 0,
    code: "",
  });

  const categorie = [
    { name: "Equity Investment", key: "equity_investment", min: "", max: "" },
    { name: "Mutual Fund", key: "mutual_fund", min: "", max: "" },
    { name: "Fixed Income", key: "fixed_income", min: "", max: "" },
    {
      name: "Cash and Cash Equivalents",
      key: "cash_and_cash_equivalents",
      min: "",
      max: "",
    },
  ];

  const { data: investmentStatusDataList } = useGetInvestmentStatusData();
  const { mutate: investmentStatusEntryData, isPending } =
    usePostInvestmentStatus();

  useEffect(() => {
    if (investmentStatusDataList?.responseData) {
      const parsedData = investmentStatusDataList?.responseData?.map(
        (category) => ({
          name: category?.thresh_name,
          key: category?.code ? category.code.trim() : "",
          min: category?.min_value ?? 0,
          max: category?.max_value ?? 0,
          subData: Array.isArray(category.sectors)
            ? category?.sectors?.map((sector) => ({
                sector: sector?.sector_name,
                min_threshold: sector?.min_value ?? 0,
                max_threshold: sector?.max_value ?? 0,
                code: sector.code ? sector.code.trim() : "",
              }))
            : [],
        })
      );
      setThresholdData(parsedData);
    }
  }, [investmentStatusDataList]);

  const handleViewChange = (e) => {
    const newView = e.target.value;
    setView(newView);

    if (newView === "Summary View") {
      setExpandedRows({});
    } else if (newView === "Detailed View") {
      const allExpanded = categorie.reduce((acc, category) => {
        acc[category.key] = true;
        return acc;
      }, {});
      setExpandedRows(allExpanded);
    }
  };

  const handleToggleExpand = (categoryKey) => {
    setExpandedRows((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  const handleDownloadExcel = () => {
    console.log("Implement logic to download Excel file");
  };

  const [thresholdData, setThresholdData] = useState(
    categorie.map((category) => ({
      ...category,
      subData: [],
    }))
  );

  const handleEditToggle = (categoryKey) => {
    setEditMode((prev) => ({
      ...prev,
      [categoryKey]: !prev[categoryKey],
    }));
  };

  const handleThresholdChange = (
    categoryKey: string,
    field: "min_value" | "max_value" | "min" | "max",
    value: string
  ) => {
    setThresholdData((prev) =>
      prev.map((category) =>
        category.key === categoryKey
          ? { ...category, [field]: Number(value) }
          : category
      )
    );
  };

  const handleSubThresholdChange = (categoryKey, index, field, value) => {
    setThresholdData((prev) =>
      prev.map((category) =>
        category.key === categoryKey
          ? {
              ...category,
              subData: category.subData.map((subItem, subIndex) =>
                subIndex === index ? { ...subItem, [field]: value } : subItem
              ),
            }
          : category
      )
    );
  };

  const handleSubmit = () => {
    const formattedPayload = thresholdData.map((category) => ({
      thresh_name: category.name,
      min_value: category.min,
      max_value: category.max,
      code: category.key,
      sectors: category.subData.map((sector) => ({
        sector_name: sector.sector,
        min_value: sector.min_threshold,
        max_value: sector.max_threshold,
        code: sector.code,
      })),
    }));

    investmentStatusEntryData(formattedPayload, {
      onSuccess: () => {
        setSnackbarOpen(true);
        reset();
      },
      onError: (error) => {
        setErrorBarOpen(true);
        if (axios.isAxiosError(error) && error.response) {
          setErrorMessage(
            error.response.data[0].details
              ? error.response.data[0].details[0]
              : error.response.data[0].sectors
              ? "Error in Cash and Cash Equivalents"
              : error.response.data[1].details
              ? error.response.data[1].details[0]
              : error.response.data[1].sectors
              ? "Error in Fixed Income"
              : error.response.data[2].details
              ? error.response.data[2].details[0]
              : error.response.data[2].sectors
              ? "Error in Mutal Fund"
              : error.response.data[3].details
              ? error.response.data[3].details[0]
              : error.response.data[3].sectors
              ? "Error in Equity Investment"
              : "Error in submitting data!"
          );
        }
      },
    });
  };

  const handleSaveClick = () => {
    if (editingIndex) {
      handleSubThresholdChange(
        editingIndex.categoryKey,
        editingIndex.subIndex,
        "sector_name",
        editedData.sector_name
      );
      handleSubThresholdChange(
        editingIndex.categoryKey,
        editingIndex.subIndex,
        "min_value",
        editedData.min_value
      );
      handleSubThresholdChange(
        editingIndex.categoryKey,
        editingIndex.subIndex,
        "max_value",
        editedData.max_value
      );
      setEditingIndex(null);
    }
  };

  const handleEditClick = (categoryKey, subIndex, subData) => {
    setEditingIndex({ categoryKey, subIndex });
    setEditedData(subData);
  };

  return (
    <React.Fragment>
      <SuccessBar
        snackbarOpen={snackbarOpen}
        message={"Threshold  Setup Successfully!"}
        setSnackbarOpen={setSnackbarOpen}
      />
      <ErrorBar
        snackbarOpen={errorBarOpen}
        message={errorMessage}
        setSnackbarOpen={setErrorBarOpen}
      />
      <Typography
        sx={{
          fontSize: "16px",
          fontWeight: 600,
          lineHeight: "19px",
          color: "#212121",
          textAlign: "center",
          width: "max-content",
          borderBottom: `1px solid ${theme.palette.secondary.main}`,
          mb: 2,
          mt: 2,
        }}
      >
        Threshold Setup
      </Typography>

      <FormControl size="small" sx={{ width: "30%" }}>
        <Select
          labelId="securities-select-label"
          id="securities-select"
          value={view}
          onChange={handleViewChange}
          open={isDropdownOpen}
          onClose={() => setDropdownOpen(false)}
          onOpen={() => setDropdownOpen(true)}
          startAdornment={<TuneIcon />}
          variant="outlined"
          sx={{
            mt: 1,
            borderBlockColor: "white",
            borderRadius: "24px",
            backgroundColor: theme.palette.primary.light,
            "& .MuiOutlinedInput-notchedOutline": {
              border: "none",
            },
            "& .MuiOutlinedInput-input": {
              ml: "6px",
            },
          }}
        >
          <MenuItem value="Summary View">Summary View</MenuItem>
          <MenuItem value="Detailed View">Detailed View</MenuItem>
        </Select>
      </FormControl>

      <Box
        sx={{
          // width: { xs: "100%", sm: "100%", md: "110%", lg: "150%", xl: "160%" },
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "row-reverse", mb: 2 }}>
          <DownloadButton
            sx={{ justifyContent: "flex-end" }}
            onClick={handleDownloadExcel}
          />
        </Box>
        <Table
          sx={{
            minWidth: 650,
            borderRadius: 2,
            border: "1px solid rgba(224, 224, 224, 1)",
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  textAlign: "center",
                  width: "3%",

                  border: "none",
                }}
              >
                S.No
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  width: "17%",
                  fontSize: "0.9rem",
                  textAlign: "left",
                  padding: "8px",
                }}
              >
                Sector
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "center",
                  padding: "8px",
                }}
              >
                Investment Threshold (Min)
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "center",
                  padding: "8px",
                }}
              >
                Investment Threshold (Max)
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  width: "13.33%",
                  fontSize: "0.9rem",
                  textAlign: "center",
                  padding: "8px",
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {thresholdData.map((category, catIndex) => (
              <React.Fragment key={category.key}>
                <TableRow>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      textAlign: "center",
                      width: "3%",

                      border: "none",
                    }}
                  >{`${catIndex + 1}`}</TableCell>
                  <TableCell
                    sx={{
                      fontWeight: "bold",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "4px 8px",
                      border: "none",
                    }}
                    align="left"
                  >
                    {category.name}
                    <IconButton
                      size="small"
                      onClick={() => handleToggleExpand(category.key)}
                      sx={{ ml: 1 }}
                    >
                      {expandedRows[category.key] ? (
                        <KeyboardArrowUp />
                      ) : (
                        <KeyboardArrowDown />
                      )}
                    </IconButton>
                  </TableCell>
                  <TableCell align="center" sx={{ border: "none" }}>
                    <TextField
                      size="small"
                      type="number"
                      value={category.min}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (value >= 0 && value <= 100) {
                          handleThresholdChange(
                            category.key,
                            "min",
                            e.target.value
                          );
                        }
                      }}
                      disabled={!editMode[category.key]}
                      inputProps={{ min: 0, max: 100 }}
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ border: "none" }}>
                    <TextField
                      size="small"
                      type="number"
                      value={category.max}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (value >= 0 && value <= 100) {
                          handleThresholdChange(
                            category.key,
                            "max",
                            e.target.value
                          );
                        }
                      }}
                      disabled={!editMode[category.key]}
                      inputProps={{ min: 0, max: 100 }}
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ border: "none" }}>
                    <IconButton
                      size="small"
                      onClick={() => handleEditToggle(category.key)}
                    >
                      {editMode[category.key] ? <Save /> : <Edit />}
                    </IconButton>
                  </TableCell>
                </TableRow>
                {expandedRows[category.key] && (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ p: 0 }}>
                      <Collapse in={expandedRows[category.key]}>
                        <Table>
                          <TableBody>
                            {category.subData.map((subData, subIndex) => (
                              <TableRow
                                key={subIndex}
                                sx={{
                                  backgroundColor:
                                    subIndex % 2 === 0 ? "#FFFFFF" : "#FAFAFA",
                                  border: "none",
                                }}
                              >
                                <TableCell
                                  sx={{
                                    border: "none",
                                    textAlign: "center",
                                    padding: "8px 8px",
                                    width: "3%",
                                  }}
                                >
                                  {`${catIndex + 1}.${subIndex + 1}`}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    border: "none",
                                    textAlign: "left",
                                    padding: "8px 16px",
                                    width: "18%",
                                  }}
                                >
                                  <TextField
                                    label="Sector"
                                    size="small"
                                    value={subData.sector}
                                    onChange={(e) =>
                                      handleSubThresholdChange(
                                        category.key,
                                        subIndex,
                                        "sector",
                                        e.target.value
                                      )
                                    }
                                    disabled={!editMode[category.key]}
                                  />
                                </TableCell>
                                <TableCell
                                  sx={{
                                    border: "none",
                                    textAlign: "center",
                                    padding: "8px 16px",
                                    width: "13.33%",
                                  }}
                                >
                                  <TextField
                                    label="Min Threshold"
                                    type="number"
                                    size="small"
                                    value={subData.min_threshold}
                                    onChange={(e) => {
                                      const value = Number(e.target.value);
                                      if (value >= 0 && value <= 100) {
                                        handleSubThresholdChange(
                                          category.key,
                                          subIndex,
                                          "min_threshold",
                                          e.target.value
                                        );
                                      }
                                    }}
                                    disabled={!editMode[category.key]}
                                    inputProps={{ min: 0, max: 100 }}
                                  />
                                </TableCell>
                                <TableCell
                                  sx={{
                                    border: "none",
                                    textAlign: "center",
                                    padding: "8px 16px",
                                    width: "13.33%",
                                  }}
                                >
                                  <TextField
                                    label="Max Threshold"
                                    type="number"
                                    size="small"
                                    value={subData.max_threshold}
                                    onChange={(e) => {
                                      const value = Number(e.target.value);
                                      if (value >= 0 && value <= 100) {
                                        handleSubThresholdChange(
                                          category.key,
                                          subIndex,
                                          "max_threshold",
                                          e.target.value
                                        );
                                      }
                                    }}
                                    disabled={!editMode[category.key]}
                                    inputProps={{ min: 0, max: 100 }}
                                  />
                                </TableCell>
                                <TableCell
                                  sx={{
                                    border: "none",
                                    textAlign: "center",
                                    padding: "8px 16px",
                                    width: "13.33%",
                                  }}
                                ></TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </Box>
      <Box sx={{ mt: 2 }}>
        <RoundedButton
          title1="Setup Thresholds"
          onClick1={handleSubmit}
          loading={isPending}
        />
      </Box>
    </React.Fragment>
  );
}

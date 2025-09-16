import React from "react";
import { Card, CardContent, Grid, Typography, useTheme } from "@mui/material";

const ReconcileCards = ({ reconcileData }) => {
  const theme = useTheme();
  return (
    <React.Fragment>
      <Grid container spacing={2}>
        <Grid
          item
          xs={12}
          md={9}
          lg={12}
          sx={{
            display: "flex",
            flexDirection: "row",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          {reconcileData.map((item) => (
            <Card
              variant="outlined"
              sx={{ minWidth: "216px", borderRadius: "16px" }}
            >
              <CardContent sx={{ textAlign: "center" }}>
                <Typography
                  sx={{
                    fontSize: "16px",
                    color: "#1C3557",
                    fontWeight: 500,
                  }}
                >
                  {item.label}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "32px",
                    fontWeight: 500,
                    color: theme.palette.secondary[800],
                  }}
                >
                  {item.label === "Difference" ? (
                    <>
                      <span style={{ color: theme.palette.secondary[400] }}>
                        रु
                      </span>{" "}
                      {item.value}
                    </>
                  ) : (
                    item.value
                  )}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Grid>
      </Grid>
    </React.Fragment>
  );
};

export default ReconcileCards;

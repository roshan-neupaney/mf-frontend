import { Box, Divider } from "@mui/material";
import NAVChart from "components/DashboardCharts/NAVChart";
import AssetsCard from "components/DashboardCharts/AssetsCard";
import IncomeExpenses from "components/DashboardCharts/IncomeExpenses";
import LiabilitiesCard from "components/DashboardCharts/LiabilitiesCard";
import SecurityTypeChart from "components/DashboardCharts/SecurityChart";
import BrokerPayableTable from "components/DashboardCharts/BrokerPayableTable";
import PayableReceivablesChart from "components/DashboardCharts/PayableReceivablesChart";
import BrokerReceivablesTable from "components/DashboardCharts/BrokerReceivablesTable";
import AllPendingDataList from "components/DashboardCharts/AllPendingDataList";

export default function Dashboard() {
  return (
    <Box
      sx={{
        width: "100%",
      }}
    >
      <Divider />
      <Box
        sx={{
          mt: 2,
        }}
      >
        <SecurityTypeChart />
        <Box
          sx={{
            display: "grid",
            mt: 2,
            gridTemplateColumns: "1fr 1fr",
            width: "100%",
            gap: 2,
          }}
        >
          <NAVChart />
          <PayableReceivablesChart />
        </Box>

        <Box
          sx={{
            display: "grid",
            mt: 2,
            gridTemplateColumns: "1fr 1fr",
            width: "100%",
            gap: 2,
          }}
        >
          <AssetsCard />
          <LiabilitiesCard />
        </Box>

        <Box>
          <BrokerReceivablesTable />
          <BrokerPayableTable />
        </Box>
        {/* <NewsAlerts /> */}
        <IncomeExpenses />
        <AllPendingDataList />
      </Box>
    </Box>
  );
}

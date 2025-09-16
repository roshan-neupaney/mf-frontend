import { Box } from "@mui/material";
import BasicTabComponent from "components/Tab/Tab";
import BonusAdjustedList from "./BonusAdjustedList";
import BonusFractionsEntry from "./BonusFractionsEntry";
import BonusFractionsPosting from "./BonusFractionsPosting";

export default function BonusAdjustmentsIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Bonus Adjustment Entry",
      value: 0,
      component: <BonusFractionsEntry />,
    },
    {
      label: "Bonus Adjustment Posting",
      value: 1,
      component: <BonusFractionsPosting />,
    },
    {
      label: "Bonus Adjusted List",
      value: 1,
      component: <BonusAdjustedList />,
    },
  ];

  return (
    <Box>
      <BasicTabComponent tabData={tabData} />
    </Box>
  );
}

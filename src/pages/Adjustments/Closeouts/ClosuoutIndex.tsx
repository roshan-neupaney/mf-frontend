import { Box } from "@mui/material";
import CloseoutList from "./CloseoutList";
import CloseoutsEntry from "./CloseoutsEntry";
import CloseoutsPosting from "./CloseoutsPosting";
import BasicTabComponent from "components/Tab/Tab";

export default function CloseoutIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Closeout Entry",
      value: 0,
      component: <CloseoutsEntry />,
    },
    {
      label: "Closeout Posting",
      value: 1,
      component: <CloseoutsPosting />,
    },
    {
      label: "Closeout List",
      value: 1,
      component: <CloseoutList />,
    },
  ];

  return (
    <Box>
      <BasicTabComponent tabData={tabData} />
    </Box>
  );
}

import React from "react";
import DayCloseEntry from "./DayCloseEntry";
import DayClosePosting from "./DayClosePosting";
import BasicTabComponent from "components/Tab/Tab";

export default function DayCloseIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Day Close Entry",
      value: 0,
      component: <DayCloseEntry />,
    },
    {
      label: "Day Close Posting",
      value: 1,
      component: <DayClosePosting />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

import React from "react";
import LTPUpdateList from "./LTPList";
import LTPUpdateImport from "./LTPUpdateImport";
import LTPUpdatePosting from "./LTPUpdatePosting";
import BasicTabComponent from "components/Tab/Tab";

export default function LTPdateIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "LTP Update Import",
      value: 0,
      component: <LTPUpdateImport />,
    },
    {
      label: "LTP Update Posting",
      value: 1,
      component: <LTPUpdatePosting />,
    },
    {
      label: "LTP Update List ",
      value: 2,
      component: <LTPUpdateList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

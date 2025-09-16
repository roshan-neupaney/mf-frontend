import React from "react";
import BondList from "./Bond List/BondList";
import StockList from "./Stock List/StockList";
import StockEntry from "./Stock Entry/StockEntry";
import BasicTabComponent from "components/Tab/Tab";
import BondEntry from "./Bond List/BondEntry";

export default function StockMappingIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Stock Entry",
      value: 0,
      component: <StockEntry />,
    },
    {
      label: "Stock List",
      value: 1,
      component: <StockList />,
    },
    {
      label: "Bond Entry",
      value: 2,
      component: <BondEntry/>,
    },
    {
      label: "Bond List",
      value: 3,
      component: <BondList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

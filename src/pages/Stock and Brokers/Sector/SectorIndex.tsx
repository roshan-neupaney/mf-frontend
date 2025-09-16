import React from "react";
import InvestmentSector from "./InvestmentSector";
import BasicTabComponent from "components/Tab/Tab";

interface TabData {
  label: string;
  value: number;
  component: any;
}

export default function Sector() {
  const tabData: TabData[] = [
    {
      label: "Investment Sector",
      value: 0,
      component: <InvestmentSector />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

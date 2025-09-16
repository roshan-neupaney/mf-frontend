import React from "react";
import StockPurchaseSummary from "./StockPurchaseSummary";
import StockSellSummary from "./StockSellSummary";
import BasicTabComponent from "components/Tab/Tab";

interface TabData {
  label: string;
  value: number;
  component: any;
}

export default function Sector() {
  const tabData: TabData[] = [
    {
      label: "Stock Purchase Summary",
      value: 0,
      component: <StockPurchaseSummary />,
    },
    {
      label: "Stock Sell Summary",
      value: 1,
      component: <StockSellSummary />
    }
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

import React from "react";
import TransferStock from "./TransferStock";
import BasicTabComponent from "components/Tab/Tab";
import TransferStockList from "./StockTransaferList";
import StockTransaferPosting from "./StockTransaferPosting";

export default function StockTransferIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Unlisted Stocks Transfer",
      value: 0,
      component: <TransferStock />,
    },
    {
      label: "Stock Transfer Posting",
      value: 1,
      component: <StockTransaferPosting />,
    },
    {
      label: "Stocks Transfer List",
      value: 2,
      component: <TransferStockList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

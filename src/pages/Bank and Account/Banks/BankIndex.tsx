import React from "react";
import BankList from "./Bank List/BankList";
import BasicTabComponent from "components/Tab/Tab";
import BankAndBranches from "./Bank and Branches/BankAndBranches";

export default function BankIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Bank Entry",
      value: 0,
      component: <BankAndBranches />,
    },
    {
      label: "Bank List",
      value: 1,
      component: <BankList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

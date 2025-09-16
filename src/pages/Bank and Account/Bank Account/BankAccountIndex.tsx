import React from "react";
import BankAccountList from "./BankAccountList";
import BasicTabComponent from "components/Tab/Tab";
import BankAccountCreate from "./BankAccountCreate";
import BankAccountPosting from "./BankAccountPosting";

const StockIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Bank Account Creation",
      value: 0,
      component: <BankAccountCreate />,
    },
    {
      label: "Bank Account Posting",
      value: 1,
      component: <BankAccountPosting />,
    },
    {
      label: "Bank Account List",
      value: 2,
      component: <BankAccountList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default StockIndex;

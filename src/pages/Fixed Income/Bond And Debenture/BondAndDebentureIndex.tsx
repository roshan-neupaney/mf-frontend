import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import BondDebentureEntry from "./BondDebentureEntry";
import SalesListOfDebenture from "./SalesListOfDebenture";
import TransactionSettlement from "./TransactionSettlement";
import BondAndDebenturePosting from "./BondAndDebenturePosting";
import BondAndDebentureSettlementPosting from "./BondAndDebentureSettlementPosting";

const DebentureIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Transaction Entry",
      value: 0,
      component: <BondDebentureEntry />,
    },
    {
      label: "Entry Posting",
      value: 1,
      component: <BondAndDebenturePosting />,
    },
    {
      label: "Transaction Settlement",
      value: 2,
      component: <TransactionSettlement />,
    },
    {
      label: "Settlement Posting",
      value: 3,
      component: <BondAndDebentureSettlementPosting />,
    },
    {
      label: "Settlement List",
      value: 5,
      component: <SalesListOfDebenture />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default DebentureIndex;

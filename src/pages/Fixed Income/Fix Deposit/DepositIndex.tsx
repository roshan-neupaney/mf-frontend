import React from "react";
import FixedDepositList from "./FixedDepositList";
import BasicTabComponent from "components/Tab/Tab";
import FixedDepositEntry from "./FixedDepositEntry";
import FixedDepositPosting from "./FixedDepositPosting";
import CancelledSettledFDList from "./CancelledFixedDepositList";
import CancelledSettledFDPosting from "./CancelledFixedDepositePosting";

const DepositIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Fixed Deposit Entry",
      value: 0,
      component: <FixedDepositEntry />,
    },
    {
      label: "Fixed Deposit Posting",
      value: 1,
      component: <FixedDepositPosting />,
    },
    {
      label: "List of Fixed Deposit",
      value: 2,
      component: <FixedDepositList />,
    },
    {
      label: "Cancelled/Settlement Posting",
      value: 3,
      component: <CancelledSettledFDPosting />,
    },
    {
      label: "Cancelled/Settled List",
      value: 4,
      component: <CancelledSettledFDList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default DepositIndex;

import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import FeesAndCommission from "./FeesAndCommission";
import FeesAndCommissionList from "./FeesAndCommissionList";
import FeesAndCommissionPosting from "./FeesAndCommissionPosting";

export default function FeesAndCommissionIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Fees and Commissions ",
      value: 0,
      component: <FeesAndCommission />,
    },
    {
      label: "Fees and Commissions Posting ",
      value: 1,
      component: <FeesAndCommissionPosting />,
    },
    {
      label: "Fees and Commissions List ",
      value: 2,
      component: <FeesAndCommissionList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

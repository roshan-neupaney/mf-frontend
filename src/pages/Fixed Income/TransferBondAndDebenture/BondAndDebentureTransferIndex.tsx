import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import BondAndDebentureTransferPosting from "./BondAndDebentureTransferPosting";
import TransferBondAndDebentureList from "./BondAndDebentureTransferList";
import TransferBondAndDebenture from "./TransferBondAndDebenture";

export default function BondAndDebentureTransferIndex() {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Unlisted Bond and Debenture Transfer",
      value: 0,
      component: <TransferBondAndDebenture />,
    },
    {
      label: "Bond and Debenture Transfer Posting",
      value: 1,
      component: <BondAndDebentureTransferPosting />,
    },
    {
      label: "Bond and Debenture Transfer List",
      value: 2,
      component: <TransferBondAndDebentureList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
}

import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import BondAndDebentureIPOList from "./BondAndDebentureIPOList";
import BondAndDebentureIPOEntry from "./BondAndDebentureIPOEntry";
import BondAndDebentureIPOPostingList from "./BondAndDebentureIPOPostingList";
import BondAndDebentureIPOAllotmentList from "./BondAndDebentureIPOAllotedList";
import BondAndDebentureIPOAllotmentPosting from "./BondAndDebentureIPOAllotmentPosting";

const BondAndDebentureIPOIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "IPO Entry",
      value: 0,
      component: <BondAndDebentureIPOEntry />,
    },
    {
      label: "IPO Posting List",
      value: 1,
      component: <BondAndDebentureIPOPostingList />,
    },
    {
      label: "IPO List",
      value: 2,
      component: <BondAndDebentureIPOList />,
    },
    {
      label: "Allotment Posting",
      value: 3,
      component: <BondAndDebentureIPOAllotmentPosting />,
    },
    {
      label: "Alloted List",
      value: 3,
      component: <BondAndDebentureIPOAllotmentList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default BondAndDebentureIPOIndex;

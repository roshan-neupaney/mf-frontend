import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import BondAndDebentureAuctionList from "./BondAndDebentureAuctionList";
import BondAndDebentureAuctionEntry from "./BondAndDebentureAuctionEntry";
import BondAndDebentureAuctionPostingList from "./BondAndDebentureAuctionPostingList";
import BondAndDebentureAuctionAllotmentList from "./BondAndDebentureAuctionAllotmentList";
import BondAndDebentureAuctionAllotmentPosting from "./BondAndDebentureAuctionAllotmentPosting";

const BondAndDebentureAuctionIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Auction Entry",
      value: 0,
      component: <BondAndDebentureAuctionEntry />,
    },
    {
      label: "Auction Posting List",
      value: 1,
      component: <BondAndDebentureAuctionPostingList />,
    },
    {
      label: "Auction List",
      value: 2,
      component: <BondAndDebentureAuctionList />,
    },
    {
      label: "Allotment Posting",
      value: 3,
      component: <BondAndDebentureAuctionAllotmentPosting />,
    },
    {
      label: "Alloted List",
      value: 3,
      component: <BondAndDebentureAuctionAllotmentList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default BondAndDebentureAuctionIndex;

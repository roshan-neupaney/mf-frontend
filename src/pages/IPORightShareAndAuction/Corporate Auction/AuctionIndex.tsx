import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import AuctionList from "./AuctionList";
import AuctionEntry from "./AuctionEntry";
import AuctionPosting from "./AuctionPosting";
import AuctionAllotmentPosting from "./AuctionAllotmentPosting";
import AuctionAllotmentList from "./AuctionAllotmentList";

const AuctionIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Auction Entry",
      value: 0,
      component: <AuctionEntry />,
    },
    {
      label: "Auction Posting List",
      value: 1,
      component: <AuctionPosting />,
    },
    {
      label: "Auction List",
      value: 2,
      component: <AuctionList />,
    },
    {
      label: "Allotment Posting",
      value: 2,
      component: <AuctionAllotmentPosting />,
    },
    {
      label: "Allotment List",
      value: 2,
      component: <AuctionAllotmentList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default AuctionIndex;

import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import UnitSIPAllotment from "./UnitSIPAllotment";
import UnitSIPAllotmentList from "./UnitSIPAllotmentList";
import UnitSIPAllotmentPosting from "./UnitSIPAllotmentPosting";

const UnitSIPAllotmentIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Admin Allotment Entry",
      value: 0,
      component: <UnitSIPAllotment />,
    },
    {
      label: "Admin Allotment Posting",
      value: 1,
      component: <UnitSIPAllotmentPosting />,
    },
    {
      label: "Admin Allotment List",
      value: 2,
      component: <UnitSIPAllotmentList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default UnitSIPAllotmentIndex;

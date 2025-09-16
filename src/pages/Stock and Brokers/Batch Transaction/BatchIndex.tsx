import React from "react";
import BatchImport from "./BatchImport";
import BasicTabComponent from "components/Tab/Tab";
import BatchImportApproval from "./BatchImportApproval";

const BatchTransactionIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Batch Import",
      value: 0,
      component: <BatchImport />,
    },
    {
      label: "Batch Import Approval",
      value: 1,
      component: <BatchImportApproval />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default BatchTransactionIndex;

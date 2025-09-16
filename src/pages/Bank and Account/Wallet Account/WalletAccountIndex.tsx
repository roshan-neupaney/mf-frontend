import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import WalletAccountList from "./WalletAccountList";
import WalletAccountPosting from "./WalletAccountPosting";
import WalletAccountCreation from "./WalletAccountCreation";

interface TabData {
  label: string;
  value: number;
  component: any;
}

const WalletAccountIndex = () => {
  const tabData: TabData[] = [
    {
      label: "Wallet Creation",
      value: 0,
      component: <WalletAccountCreation />,
    },
    {
      label: "Wallet Posting",
      value: 1,
      component: <WalletAccountPosting />,
    },
    {
      label: "Wallet Account List",
      value: 2,
      component: <WalletAccountList />,
    },
  ];
  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default WalletAccountIndex;

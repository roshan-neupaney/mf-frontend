import React from "react";
import BasicTabComponent from "components/Tab/Tab";
import CollectionPosting from "./CollectionPosting";
import InterestCollection from "./InterestCollection";
import InterestCollectionList from "./InterestCollectionList";

const IntrestCollectionIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Collection Entry",
      value: 0,
      component: <InterestCollection />,
    },
    {
      label: "Collection Posting",
      value: 1,
      component: <CollectionPosting />,
    },
    {
      label: "Collection List",
      value: 1,
      component: <InterestCollectionList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default IntrestCollectionIndex;

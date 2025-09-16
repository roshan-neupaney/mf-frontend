import React from "react";
import AutoBooking from "./AutoBooking";
import AutoBookingList from "./AutoBookingList";
import BasicTabComponent from "components/Tab/Tab";
import AutoBookingPosting from "./AutoBookingPosting";

const AutoBookingIndex = () => {
  interface TabData {
    label: string;
    value: number;
    component: any;
  }

  const tabData: TabData[] = [
    {
      label: "Auto Booking Entry",
      value: 0,
      component: <AutoBooking />,
    },
    {
      label: "Auto Booking Posting",
      value: 1,
      component: <AutoBookingPosting />,
    },
    {
      label: "Auto Booking List",
      value: 2,
      component: <AutoBookingList />,
    },
  ];

  return (
    <React.Fragment>
      <BasicTabComponent tabData={tabData} />
    </React.Fragment>
  );
};

export default AutoBookingIndex;

import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import Login from "pages/Login";
import { routes } from "./routes";
import PublicLayout from "layout/PublicLayout";
import PrivateLayout from "layout/PrivateLayout";
import SpinningLoader from "components/Loader/Loader";

export default function MainRoutes() {
  return (
    <>
      <Routes>
        <Route element={<PrivateLayout />}>
          {routes.map((item, index) => (
            <Route
              key={index}
              path={item.path}
              element={
                <Suspense fallback={<SpinningLoader />}>
                  {item.component}
                </Suspense>
              }
            />
          ))}
        </Route>

        <Route element={<PublicLayout />}>
          <Route path="/" element={<Login />} />
        </Route>
      </Routes>
    </>
  );
}

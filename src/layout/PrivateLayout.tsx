import { useEffect } from "react";
import { Box } from "@mui/material";
import { jwtDecode } from "jwt-decode";
import Navbar from "components/navbar/Navbar";
import { useGlobalStore } from "store/GlobalStore";
import BreadCrumbs from "components/Breadcrumbs/Breadcrumbs";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { usePostGenerateAccessToken } from "services/loginServices";

type decodedJWt = {
  iat: number;
  exp: number;
};

export default function PrivateLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const accessToken = localStorage.getItem("access_token");
  const refreshToken = localStorage.getItem("refresh_token");
  const createScheme = useGlobalStore((state) => state.createScheme);

  const { mutate: generateAccessToken } = usePostGenerateAccessToken();

  useEffect(() => {
    if (accessToken) {
      try {
        const decodedToken: decodedJWt = jwtDecode(accessToken);
        const expirationTime = decodedToken.exp * 1000;
        const currentTime = Date.now();
        const timeUntilExpiration = expirationTime - currentTime;
        const tokenThreshold = 2 * 60 * 1000;
        if (timeUntilExpiration > tokenThreshold) {
          setTimeout(() => {
            if (refreshToken) {
              generateAccessToken(
                { refresh_token: refreshToken },
                {
                  onError: () => {
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh_token");
                    navigate("/", { replace: true });
                  },
                }
              );
            }
          }, timeUntilExpiration - tokenThreshold);
        } else {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          navigate("/", { replace: true });
        }
      } catch (error) {
        // console.error("Error decoding token:", error);
      }
    } else {
      localStorage.removeItem("access_token");
      navigate("/", { replace: true });
    }

    if (!createScheme && location.pathname === "/scheme-creation") {
      navigate("/mutual-fund-scheme-setup", { replace: true });
    }
  }, [
    accessToken,
    navigate,
    createScheme,
    location.pathname,
    refreshToken,
    generateAccessToken,
  ]);

  return (
    <Box sx={{ display: "flex" }}>
      <Navbar />
      <Box sx={{ 
        p: "15px 20px", 
        width: "100%", 
        maxWidth: "1900px"
        }}>
        <BreadCrumbs />
        <Outlet />
      </Box>
    </Box>
  );
}

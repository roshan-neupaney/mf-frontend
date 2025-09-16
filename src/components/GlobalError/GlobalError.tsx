import ErrorBar from "../Snackbar/ErrorBar";
import { useError } from "../../context/ErrorContext";

const GlobalError = () => {
  const { error, clearError } = useError();

  return (
    <ErrorBar
      snackbarOpen={!!error}
      setSnackbarOpen={clearError}
      message={error}
    />
  );
};

export default GlobalError;

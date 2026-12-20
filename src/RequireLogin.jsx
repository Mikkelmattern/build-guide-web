import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";

/**
 * Protects the routes inside it: guests are sent to the login page.
 * This only hides pages in the browser. The API still checks the token on every request.
 */
export default function RequireLogin() {
  const context = useOutletContext();
  const location = useLocation();

  if (!context.user) {
    // Remember where they were going, so the login page can send them back
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  // Passes user and setUser on to the pages inside
  return <Outlet context={context} />;
}

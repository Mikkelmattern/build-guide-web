import { BrowserRouter, Route, Routes } from "react-router-dom";
import GuideEditor from "./GuideEditor";
import GuideList from "./GuideList";
import GuidePage from "./GuidePage";
import Layout from "./Layout";
import LoginPage from "./LoginPage";
import MyGuides from "./MyGuides";
import RequireLogin from "./RequireLogin";
import SignupPage from "./SignupPage";

/** Decides which page to show for each URL. */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Layout shows the navbar, and the page for the URL inside its <Outlet /> */}
        <Route element={<Layout />}>
          <Route path="/" element={<GuideList />} />
          <Route path="/guides/:id" element={<GuidePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Everything inside RequireLogin is only for logged-in users */}
          <Route element={<RequireLogin />}>
              <Route path="/my-guides">
                  <Route index element={<MyGuides />} />
                  <Route path=":id" element={<GuideEditor />} />
                  <Route path=":id/edit" element={<GuideEdit />} />
              </Route>
          </Route>

          <Route path="*" element={<p>Page not found</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

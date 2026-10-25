import { Route, Routes } from "react-router-dom";
import { LoginPage, SignupPage } from "../pages/AccountPage.jsx";
import { HelpPage } from "../pages/HelpPage.jsx";
import { ListingPage } from "../pages/ListingPage.jsx";
import { ProfilePage } from "../pages/ProfilePage.jsx";
import { TripsPage } from "../pages/TripsPage.jsx";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/help" element={<HelpPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/reservations" element={<TripsPage mode="current" />} />
      <Route path="/reservations/history" element={<TripsPage mode="history" />} />
      <Route element={<ListingPage />}>
        <Route index />
        <Route path="photos" />
        <Route path="photos/:photoId" />
        <Route path="listing/:id" />
        <Route path="listing/:id/photos" />
        <Route path="listing/:id/photos/:photoId" />
      </Route>
    </Routes>
  );
}

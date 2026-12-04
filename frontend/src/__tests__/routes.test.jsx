import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { renderWithProviders } from "../test-utils";
import ProtectedRoute from "../components/ProtectedRoute";

const routes = (
  <Routes>
    <Route element={<ProtectedRoute roles={["admin"]} />}>
      <Route path="/admin" element={<div>Espace admin</div>} />
    </Route>
    <Route path="/forbidden" element={<div>Accès refusé</div>} />
    <Route path="/login" element={<div>Page de connexion</div>} />
  </Routes>
);

describe("ProtectedRoute", () => {
  it("redirects anonymous users to login", () => {
    renderWithProviders(routes, { route: "/admin" });
    expect(screen.getByText("Page de connexion")).toBeInTheDocument();
  });

  it('shows "Accès refusé" when the role is not allowed', () => {
    renderWithProviders(routes, {
      route: "/admin",
      user: { role: "user", firstName: "A" },
    });
    expect(screen.getByText("Accès refusé")).toBeInTheDocument();
  });

  it("lets an allowed role in", () => {
    renderWithProviders(routes, {
      route: "/admin",
      user: { role: "admin", firstName: "A" },
    });
    expect(screen.getByText("Espace admin")).toBeInTheDocument();
  });
});

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "../test-utils";
import ReservationActions from "../components/ReservationActions";
import { reservationsApi } from "../api/services";

jest.mock("../api/services", () => ({
  reservationsApi: {
    handover: jest.fn(),
    giveBack: jest.fn(),
    cancel: jest.fn(),
  },
}));

describe("ReservationActions", () => {
  beforeEach(() => jest.clearAllMocks());

  it("manager records a handover", async () => {
    reservationsApi.handover.mockResolvedValue({});
    renderWithProviders(
      <ReservationActions
        reservation={{ _id: "r1", status: "confirmée" }}
        role="gestionnaire"
      />,
    );
    expect(
      screen.queryByText("Annuler la réservation"),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Enregistrer la remise"));
    await waitFor(() =>
      expect(reservationsApi.handover).toHaveBeenCalledWith("r1"),
    );
  });

  it("manager records a return with delay and damages", async () => {
    reservationsApi.giveBack.mockResolvedValue({});
    renderWithProviders(
      <ReservationActions
        reservation={{ _id: "r2", status: "en cours" }}
        role="gestionnaire"
      />,
    );
    fireEvent.change(screen.getByLabelText(/Retard/), {
      target: { value: "15" },
    });
    fireEvent.change(screen.getByLabelText(/Dommages/), {
      target: { value: "Rayure" },
    });
    fireEvent.click(screen.getByText("Enregistrer le retour"));
    await waitFor(() =>
      expect(reservationsApi.giveBack).toHaveBeenCalledWith("r2", {
        delayMinutes: 15,
        damageNotes: "Rayure",
      }),
    );
  });

  it("displays the server refusal", async () => {
    reservationsApi.cancel.mockRejectedValue({
      response: { data: { message: "Annulation impossible" } },
    });
    renderWithProviders(
      <ReservationActions
        reservation={{ _id: "r3", status: "confirmée" }}
        role="user"
      />,
    );
    fireEvent.click(screen.getByText("Annuler la réservation"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Annulation impossible",
    );
  });

  it("shows no action for a finished reservation", () => {
    const { container } = renderWithProviders(
      <ReservationActions
        reservation={{ _id: "r4", status: "terminée" }}
        role="admin"
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "../test-utils";
import BookingForm from "../components/BookingForm";
import { reservationsApi } from "../api/services";

jest.mock("../api/services", () => ({
  reservationsApi: { create: jest.fn() },
}));

const equipment = {
  _id: "e1",
  name: "Perceuse",
  store: { name: "Casablanca" },
};

function fillValid() {
  fireEvent.change(screen.getByLabelText(/Date et heure de début/), {
    target: { value: "2099-01-01T10:00" },
  });
  fireEvent.change(screen.getByLabelText(/Durée/), { target: { value: "3" } });
  fireEvent.click(screen.getByText("Voir le récapitulatif"));
}

describe("BookingForm", () => {
  beforeEach(() => jest.clearAllMocks());

  it("rejects invalid input", () => {
    renderWithProviders(<BookingForm equipment={equipment} />);
    fireEvent.click(screen.getByText("Voir le récapitulatif"));
    expect(
      screen.getByText("La date de début est obligatoire"),
    ).toBeInTheDocument();
    expect(screen.getByText("La durée est obligatoire")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Durée/), {
      target: { value: "-2" },
    });
    fireEvent.change(screen.getByLabelText(/Date et heure de début/), {
      target: { value: "2000-01-01T10:00" },
    });
    fireEvent.click(screen.getByText("Voir le récapitulatif"));
    expect(screen.getByText(/dans le futur/)).toBeInTheDocument();
    expect(screen.getByText(/strictement positif/)).toBeInTheDocument();
    expect(reservationsApi.create).not.toHaveBeenCalled();
  });

  it("shows the API conflict error after confirmation", async () => {
    reservationsApi.create.mockRejectedValue({
      response: { status: 409, data: { message: "Conflit : déjà réservé" } },
    });
    renderWithProviders(<BookingForm equipment={equipment} />);
    fillValid();
    expect(screen.getByText("Récapitulatif")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Confirmer la réservation"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Conflit : déjà réservé",
    );
    expect(reservationsApi.create).toHaveBeenCalledWith(
      expect.objectContaining({ equipment: "e1", durationHours: 3 }),
    );
  });
});

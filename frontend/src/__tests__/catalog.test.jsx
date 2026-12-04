import { screen } from "@testing-library/react";
import { renderWithProviders } from "../test-utils";
import EquipmentCatalog from "../components/EquipmentCatalog";
import { equipmentApi } from "../api/services";

jest.mock("../api/services", () => ({ equipmentApi: { list: jest.fn() } }));

const page = (data) => ({ data, total: data.length, page: 1, pages: 1 });

describe("EquipmentCatalog", () => {
  it("shows loading then the equipment loaded from the API", async () => {
    equipmentApi.list.mockResolvedValue(
      page([
        {
          _id: "1",
          name: "Perceuse Bosch",
          category: "Outillage",
          description: "Pro",
          status: "disponible",
        },
        {
          _id: "2",
          name: "Meuleuse",
          category: "Outillage",
          description: "Pro",
          status: "maintenance",
        },
      ]),
    );
    renderWithProviders(
      <EquipmentCatalog storeId="s1" linkPrefix="/client/equipment" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Chargement");
    expect(await screen.findByText("Perceuse Bosch")).toBeInTheDocument();
    expect(screen.getAllByText("Réserver")).toHaveLength(1); // no action for equipment in maintenance
  });

  it("shows an error message when the API fails", async () => {
    equipmentApi.list.mockRejectedValue({
      response: { data: { message: "Erreur serveur test" } },
    });
    renderWithProviders(<EquipmentCatalog storeId="s1" />);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Erreur serveur test",
    );
  });

  it("shows an empty state", async () => {
    equipmentApi.list.mockResolvedValue(page([]));
    renderWithProviders(<EquipmentCatalog storeId="s1" />);
    expect(
      await screen.findByText("Aucun matériel trouvé"),
    ).toBeInTheDocument();
  });
});

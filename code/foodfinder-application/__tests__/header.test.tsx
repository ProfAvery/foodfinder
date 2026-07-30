import { render, screen } from "@testing-library/react";
import { useSession } from "next-auth/react";
import Header from "components/header";

jest.mock("next-auth/react");
describe("The Header component", () => {
    it("renders unchanged when logged out", async () => {
        (useSession as jest.Mock).mockReturnValueOnce({
            data: { user: {} },
            status: "unauthenticated",
        });

        render(<Header />);

        expect(
            screen.getByRole("img", { name: "Logo: Food Finder" })
        ).toBeTruthy();
        expect(screen.getByText("Sign in")).toBeTruthy();
    });

    it("renders unchanged when logged in", async () => {
        (useSession as jest.Mock).mockReturnValueOnce({
            data: {
                user: {
                    name: "test user",
                    fdlst_private_userId: "rndmusr",
                },
            },
            status: "authenticated",
        });

        render(<Header />);

        expect(
            screen.getByRole("img", { name: "Logo: Food Finder" })
        ).toBeTruthy();
        expect(screen.getByText("test user")).toBeTruthy();
        expect(screen.getByText("Your wish list")).toBeTruthy();
        expect(screen.getByText("Sign out")).toBeTruthy();
    });
});

const baseUrl = process.env.BASE_URL || "http://localhost:3000";

interface Location {
    location_id: string;
    name: string;
}

async function request(
    path: string,
    init?: RequestInit
): Promise<Response> {
    return fetch(new URL(path, baseUrl), init);
}

async function waitForApplication(): Promise<void> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= 30; attempt++) {
        try {
            const response = await request("/");

            if (response.ok) {
                return;
            }

            lastError = new Error(
                `Application returned HTTP ${response.status}`
            );
        } catch (error) {
            lastError = error;
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    throw new Error(
        `Application did not become ready at ${baseUrl}: ${String(lastError)}`
    );
}

beforeAll(waitForApplication, 35_000);

describe("FoodFinder application smoke tests", () => {
    test("serves the home page", async () => {
        const response = await request("/");
        const body = await response.text();

        expect(response.status).toBe(200);
        expect(body).toContain("Welcome to the Food Finder!");
        expect(body).toContain("The Roasted Bean");
    });

    test("server-renders a location page", async () => {
        const response = await request("/location/56018");
        const body = await response.text();

        expect(response.status).toBe(200);
        expect(body).toContain("The Roasted Bean");
        expect(body).toContain("Brooklyn");
    });

    test("reads seeded locations through the API route", async () => {
        const response = await request("/api/test-middleware");
        const locations = (await response.json()) as Location[];

        expect(response.status).toBe(200);
        expect(locations).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    location_id: "56018",
                    name: "The Roasted Bean",
                }),
            ])
        );
    });

    test("reads seeded locations through GraphQL", async () => {
        const response = await request("/api/graphql", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                query: `
                    query SmokeTest {
                        allLocations {
                            location_id
                            name
                        }
                    }
                `,
            }),
        });

        const result = (await response.json()) as {
            data?: {
                allLocations: Location[];
            };
            errors?: unknown[];
        };

        expect(response.status).toBe(200);
        expect(result.errors).toBeUndefined();
        expect(result.data?.allLocations).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    location_id: "56018",
                    name: "The Roasted Bean",
                }),
            ])
        );
    });

    test("serves the NextAuth session endpoint", async () => {
        const response = await request("/api/auth/session");

        expect(response.status).toBe(200);
        expect(response.headers.get("content-type")).toContain(
            "application/json"
        );
    });
});
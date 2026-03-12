import { test, expect } from "../testUtils/fixtures";

const INCREMENT_BY_1_UUID = "c8f1e2a3-4b5d-4c6e-9f0a-1b2c3d4e5f6a";
const INCREMENT_BY_2_UUID = "d7e8f9a0-1b2c-4d3e-8f4a-5b6c7d8e9f0b";

test("increment counter by 1 then by 2 via stagehand (demonstrates cache)", async ({ sh: { manager, page } }) => {
    await page.goto("http://localhost:3000");

    // First call — cache MISS, Stagehand uses LLM to find and click the button
    const result1 = await manager.act("click the Increment by 1 button", INCREMENT_BY_1_UUID, page);
    expect(result1.success).toBe(true);
    await expect(page.getByTestId("count")).toHaveText("1");

    // Second call — cache MISS on first run, HIT on subsequent runs
    const result2 = await manager.act("click the Increment by 2 button", INCREMENT_BY_2_UUID, page);
    expect(result2.success).toBe(true);
    await expect(page.getByTestId("count")).toHaveText("3");
});

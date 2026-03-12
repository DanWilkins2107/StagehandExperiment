import { test, expect } from "@playwright/test";
import { StagehandManager } from "../testUtils/wrappedActions";

const INCREMENT_UUID = "a1b2c3d4-0000-0000-0000-000000000001";

test("increment counter via stagehand (demonstrates cache)", async () => {
    const manager = new StagehandManager();
    const page = await manager.init();

    await page.goto("http://localhost:3000");

    // First call — cache MISS, Stagehand uses LLM to find and click the button
    const result1 = await manager.act("click the Increment button", INCREMENT_UUID, page);
    expect(result1.success).toBe(true);
    await expect(page.getByTestId("count")).toHaveText("1");

    // Second call — cache HIT, returns stored result without any LLM call
    const result2 = await manager.act("click the Increment button", INCREMENT_UUID, page);
    expect(result2.success).toBe(true);
    await expect(page.getByTestId("count")).toHaveText("2");

    await manager.stagehand.close();
});

import { test as base, type Page } from "@playwright/test";
import { StagehandManager } from "./wrappedActions";
import { cacheManager } from "./cacheManager";

export const test = base.extend<{ sh: { manager: StagehandManager; page: Page } }>({
    sh: async ({}, use, testInfo) => {
        if (testInfo.retry > 0) {
            cacheManager.backup();
            cacheManager.clearEntries();
        }

        const manager = new StagehandManager();
        const page = await manager.init();

        await use({ manager, page });

        if (testInfo.status !== "passed" && testInfo.retry > 0) {
            cacheManager.restore();
        }
        await manager.close();
    },
});

export { expect } from "@playwright/test";

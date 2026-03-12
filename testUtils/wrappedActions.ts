import { Stagehand } from "@browserbasehq/stagehand";
import type { ActResult, Action } from "@browserbasehq/stagehand";
import { chromium, type Page } from "@playwright/test";
import dotenv from "dotenv";
import { CacheManager } from "./cacheManager";

dotenv.config();

const cacheManager = new CacheManager();

async function replayActions(actions: Action[], page: Page): Promise<void> {
    for (const action of actions) {
        const locator = page.locator(action.selector);
        switch (action.method) {
            case "click":
                await locator.click();
                break;
            case "fill":
            case "type":
                await locator.fill(action.arguments?.[0] ?? "");
                break;
            case "select":
                await locator.selectOption(action.arguments?.[0] ?? "");
                break;
            default:
                await locator.click();
        }
    }
}

export class StagehandManager {
    stagehand = new Stagehand({
        env: "LOCAL",
        model: {
            modelName: "anthropic/claude-sonnet-4-5",
            apiKey: process.env.ANTHROPIC_API_KEY,
        },
    });

    public async init(): Promise<Page> {
        await this.stagehand.init();
        const browser = await chromium.connectOverCDP(this.stagehand.connectURL());
        return browser.contexts()[0].pages()[0];
    }

    public async act(description: string, uuid: string, page: Page): Promise<ActResult> {
        if (cacheManager.has(uuid)) {
            console.log(`[Cache HIT]  ${uuid} - "${description}" - replaying actions...`);
            const cached = cacheManager.get(uuid)!;
            await replayActions(cached.actions, page);
            return cached;
        }

        console.log(`[Cache MISS] ${uuid} - "${description}" - executing...`);
        const result = await this.stagehand.act(description, { page });

        if (result.success) {
            cacheManager.set(uuid, description, result);
        }

        return result;
    }
}

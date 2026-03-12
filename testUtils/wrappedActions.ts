import { Stagehand } from "@browserbasehq/stagehand";
import type { ActResult, Action } from "@browserbasehq/stagehand";
import { chromium, type Page, type Browser } from "@playwright/test";
import dotenv from "dotenv";
import { cacheManager } from "./cacheManager";

dotenv.config();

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
        systemPrompt:
            "When selecting elements, prioritize semantic intent over DOM position. " +
            "Match elements based on their purpose, label, or visible text — even if the wording differs slightly from the instruction. " +
            "Never use an element's position (e.g. 'nearest element') as the primary selection criterion. " +
            "If no element clearly and unambiguously matches the instruction's intent, return an empty object — do not guess or fall back to the closest option.",
    });

    private _cdpBrowser: Browser | null = null;

    public async init(): Promise<Page> {
        await this.stagehand.init();
        this._cdpBrowser = await chromium.connectOverCDP(this.stagehand.connectURL());
        return this._cdpBrowser.contexts()[0].pages()[0];
    }

    public async close(): Promise<void> {
        if (this._cdpBrowser) {
            await this._cdpBrowser.close();
            this._cdpBrowser = null;
        }
        await this.stagehand.close();
    }

    public async act(description: string, uuid: string, page: Page): Promise<ActResult> {
        if (cacheManager.has(uuid)) {
            console.log(`[Cache HIT]  ${uuid} - "${description}" - replaying actions...`);
            const cached = cacheManager.get(uuid)!;
            try {
                await replayActions(cached.actions, page);
                return cached;
            } catch {
                console.log(`[Selector stale] ${uuid} — retrying via LLM...`);
                cacheManager.delete(uuid);
                // fall through to LLM call below
            }
        }

        console.log(`[Cache MISS] ${uuid} - "${description}" - executing...`);
        const result = await this.stagehand.act(description, { page });

        if (result.success) {
            cacheManager.set(uuid, description, result);
        }

        return result;
    }
}

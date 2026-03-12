import fs from "fs";
import path from "path";
import type { ActResult } from "@browserbasehq/stagehand";

interface CacheEntry {
    uuid: string;
    description: string;
    result: ActResult;
}

interface ActionCache {
    [uuid: string]: CacheEntry;
}

class CacheManager {
    private cachePath: string;
    private cache: ActionCache;
    private _backup: ActionCache = {};

    constructor(cachePath = path.join(__dirname, "cache", "actionCache.json")) {
        this.cachePath = cachePath;
        this.cache = this.load();
    }

    private load(): ActionCache {
        const dir = path.dirname(this.cachePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        if (!fs.existsSync(this.cachePath)) {
            return {};
        }
        try {
            return JSON.parse(fs.readFileSync(this.cachePath, "utf-8"));
        } catch {
            return {};
        }
    }

    private save(): void {
        fs.writeFileSync(this.cachePath, JSON.stringify(this.cache, null, 2), "utf-8");
    }

    has(uuid: string): boolean {
        return uuid in this.cache;
    }

    get(uuid: string): ActResult | null {
        return this.cache[uuid]?.result ?? null;
    }

    set(uuid: string, description: string, result: ActResult): void {
        this.cache[uuid] = { uuid, description, result };
        this.save();
    }

    delete(uuid: string): void {
        delete this.cache[uuid];
        this.save();
    }

    backup(): void {
        this._backup = JSON.parse(JSON.stringify(this.cache));
    }

    clearEntries(): void {
        this.cache = {};
        this.save();
    }

    restore(): void {
        this.cache = this._backup;
        this.save();
    }
}

export { CacheManager };
export const cacheManager = new CacheManager();
export type { CacheEntry, ActionCache };

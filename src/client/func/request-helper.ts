import { HttpMethod, UType } from "xjs-common";

export namespace RequestHelper {
    export async function get<RES = any>(reqPath: string, params?: Record<string, any>): Promise<RES> {
        const entries = Object.entries(params ?? {}).flatMap(e => UType.takeAsArray(e[1]).map(v => [e[0], v] as [string, any]));
        const e = params ? `${reqPath}?${new URLSearchParams(entries).toString()}` : reqPath;
        return await request(HttpMethod.Get, e);
    }
    export async function post<RES = any>(reqPath: string, body?: BodyInit | null): Promise<RES> {
        return await request(HttpMethod.Post, reqPath, body);
    }
    export async function put<RES = void>(reqPath: string, body?: BodyInit | null): Promise<RES> {
        return await request(HttpMethod.Put, reqPath, body);
    }
    export async function del(reqPath: string, body?: BodyInit | null): Promise<void> {
        await request(HttpMethod.Delete, reqPath, body);
    }
    async function request<RES = any>(method: HttpMethod, reqPath: string, body?: BodyInit | null): Promise<RES> {
        const res = await fetch(`/api/${reqPath.replace(/^(\/)\1*/, "")}`, { method, body });
        if (!res.ok) throw new Error(`accepted a status code ${res.status}.`);
        return await res.json().catch(() => { });
    }
}
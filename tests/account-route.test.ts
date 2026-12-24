// "Delete account": the route checks the login, removes the cloud copy and
// asks Supabase to delete the login. Supabase and the database are faked.
import { beforeEach, describe, expect, it, vi } from "vitest";

const deleted: string[] = [];
const rows: unknown[] = [];
const booksOf: string[] = [];

vi.mock("@/lib/server/auth", async (orig) => {
  const real = await orig<typeof import("@/lib/server/auth")>();
  return {
    ...real,
    authEnabled: () => true,
    userFromToken: async (t: string) => (t === "mom" ? { id: "11111111-1111-1111-1111-111111111111", email: "mom@example.com" } : null),
    deleteUser: async (id: string) => {
      deleted.push(id);
    },
  };
});

vi.mock("@/lib/server/db", () => ({
  db: () => (strings: TemplateStringsArray, ...values: unknown[]) => {
    rows.push([strings.join("?"), ...values]);
    return Promise.resolve([]);
  },
  migrate: async () => {},
}));

vi.mock("@/lib/server/books", () => ({
  deleteFamilyBooks: async (owner: string) => {
    booksOf.push(owner);
  },
}));

const req = (token: string | null) => new Request("http://test/api/account", { method: "DELETE", headers: token ? { Authorization: `Bearer ${token}` } : {} });

describe("/api/account DELETE", () => {
  beforeEach(() => {
    deleted.length = 0;
    rows.length = 0;
    booksOf.length = 0;
  });

  it("refuses without a valid login", async () => {
    const { DELETE } = await import("@/app/api/account/route");
    expect((await DELETE(req(null))).status).toBe(401);
    expect((await DELETE(req("stranger"))).status).toBe(401);
    expect(deleted).toEqual([]);
    expect(rows).toEqual([]);
    expect(booksOf).toEqual([]);
  });

  it("removes the family's data, textbooks and the login", async () => {
    const { DELETE } = await import("@/app/api/account/route");
    const res = await DELETE(req("mom"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: true });
    expect(rows).toEqual([["delete from family_data where user_id = ?", "11111111-1111-1111-1111-111111111111"]]);
    expect(booksOf).toEqual(["11111111-1111-1111-1111-111111111111"]);
    expect(deleted).toEqual(["11111111-1111-1111-1111-111111111111"]);
  });
});

describe("deleteUser", () => {
  it("calls the Supabase admin API with the server key", async () => {
    vi.stubEnv("SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_test");
    const calls: [string, RequestInit][] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push([url, init]);
      return new Response(null, { status: 404 });
    });
    const { deleteUser } = await vi.importActual<typeof import("@/lib/server/auth")>("@/lib/server/auth");
    await deleteUser("abc");
    expect(calls[0][0]).toBe("https://x.supabase.co/auth/v1/admin/users/abc");
    expect(calls[0][1]).toMatchObject({ method: "DELETE", headers: { apikey: "sb_secret_test" } });
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
});

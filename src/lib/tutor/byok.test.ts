import { describe, expect, it } from "vitest";
import {
  buildByokHeaders,
  BYOK_HEADERS,
  checkByokHost,
  isPrivateHost,
  normalizeBaseUrl,
  validateByokShape,
} from "./byok";

describe("normalizeBaseUrl", () => {
  it("strips trailing slashes and pasted endpoint suffixes", () => {
    expect(normalizeBaseUrl(" https://api.deepseek.com/v1/ ")).toBe("https://api.deepseek.com/v1");
    expect(normalizeBaseUrl("https://api.openai.com/v1/chat/completions")).toBe(
      "https://api.openai.com/v1"
    );
    expect(normalizeBaseUrl("http://localhost:11434/v1/models/")).toBe(
      "http://localhost:11434/v1"
    );
  });
});

describe("validateByokShape", () => {
  it("accepts a valid OpenAI-compatible config and trims fields", () => {
    const res = validateByokShape({
      baseUrl: "https://api.deepseek.com/v1/",
      model: " deepseek-chat ",
      apiKey: " sk-test ",
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value).toEqual({
      baseUrl: "https://api.deepseek.com/v1",
      model: "deepseek-chat",
      apiKey: "sk-test",
    });
  });

  it("allows an empty API key for local servers", () => {
    const res = validateByokShape({
      baseUrl: "http://localhost:11434/v1",
      model: "qwen2.5:7b",
      apiKey: "",
    });
    expect(res.ok).toBe(true);
  });

  it("rejects bad URLs, models and keys", () => {
    expect(validateByokShape({ baseUrl: "not a url", model: "m", apiKey: "" }).ok).toBe(false);
    expect(validateByokShape({ baseUrl: "ftp://host/v1", model: "m", apiKey: "" }).ok).toBe(false);
    expect(validateByokShape({ baseUrl: "https://u:p@host/v1", model: "m", apiKey: "" }).ok).toBe(false);
    expect(validateByokShape({ baseUrl: "https://host/v1", model: "bad model", apiKey: "" }).ok).toBe(false);
    expect(validateByokShape({ baseUrl: "https://host/v1", model: "m", apiKey: "sk a" }).ok).toBe(false);
    expect(validateByokShape({ baseUrl: "https://host/v1", model: "", apiKey: "" }).ok).toBe(false);
  });
});

describe("isPrivateHost", () => {
  it("detects loopback, LAN and metadata addresses", () => {
    for (const h of [
      "localhost",
      "foo.localhost",
      "127.0.0.1",
      "10.0.0.5",
      "172.16.0.1",
      "172.31.255.255",
      "192.168.1.1",
      "169.254.169.254",
      "100.64.0.1",
      "0.0.0.0",
      "::1",
      "[::1]",
      "fd00::1",
      "fe80::1",
      "::ffff:127.0.0.1",
      "ollama.local",
    ]) {
      expect(isPrivateHost(h), h).toBe(true);
    }
    expect(isPrivateHost("172.32.0.1")).toBe(false);
    expect(isPrivateHost("8.8.8.8")).toBe(false);
    expect(isPrivateHost("api.deepseek.com")).toBe(false);
  });
});

describe("checkByokHost", () => {
  it("blocks http and private hosts when local endpoints are not allowed", () => {
    expect(checkByokHost(new URL("https://api.deepseek.com/v1"), { allowLocal: false }).ok).toBe(true);
    expect(checkByokHost(new URL("http://api.deepseek.com/v1"), { allowLocal: false }).ok).toBe(false);
    expect(checkByokHost(new URL("http://localhost:11434/v1"), { allowLocal: false }).ok).toBe(false);
    expect(checkByokHost(new URL("https://127.0.0.1/v1"), { allowLocal: false }).ok).toBe(false);
  });

  it("allows localhost http in local mode", () => {
    expect(checkByokHost(new URL("http://localhost:11434/v1"), { allowLocal: true }).ok).toBe(true);
    expect(checkByokHost(new URL("http://192.168.1.20:8000/v1"), { allowLocal: true }).ok).toBe(true);
  });
});

describe("buildByokHeaders", () => {
  it("maps config to the transport headers", () => {
    const headers = buildByokHeaders({
      baseUrl: "https://api.deepseek.com/v1",
      model: "deepseek-chat",
      apiKey: "sk-test",
    });
    expect(headers[BYOK_HEADERS.baseUrl]).toBe("https://api.deepseek.com/v1");
    expect(headers[BYOK_HEADERS.model]).toBe("deepseek-chat");
    expect(headers[BYOK_HEADERS.key]).toBe("sk-test");
  });
});

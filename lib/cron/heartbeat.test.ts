import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { heartbeatUrl, jobsFailed } from "./heartbeat";

describe("heartbeatUrl", () => {
  it("calls nothing while HEARTBEAT_URL isn't set", () => {
    assert.equal(heartbeatUrl(undefined, false), null);
    assert.equal(heartbeatUrl("   ", true), null);
  });
  it("calls the URL itself after a good run, and /fail after it when a job failed", () => {
    assert.equal(heartbeatUrl("https://hc-ping.com/abc", false), "https://hc-ping.com/abc");
    assert.equal(heartbeatUrl("https://hc-ping.com/abc", true), "https://hc-ping.com/abc/fail");
    assert.equal(heartbeatUrl(" https://hc-ping.com/abc/ ", true), "https://hc-ping.com/abc/fail");
  });
});

describe("jobsFailed", () => {
  it("is true only when a job reported { failed: 1 }", () => {
    assert.equal(jobsFailed({}), false);
    assert.equal(jobsFailed({ sandboxes: { deleted: 2 }, backup: { tables: 14, rows: 5766, bytes: 66279, pruned: 0 } }), false);
    assert.equal(jobsFailed({ sharedDemo: { failed: 1 }, backup: { tables: 14, rows: 5766, bytes: 66279, pruned: 0 } }), true);
  });
});

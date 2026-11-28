import { describe, expect, it } from "vitest";
import { api, DEMO_MEETING_ID } from "@/lib/api";

describe("mock demo flow", () => {
  it("shows follow-up tasks only after the customer confirms the summary", async () => {
    await api.reset();
    expect(await api.getTasks()).toHaveLength(0);
    await api.demoGoto(6);
    expect((await api.getSummary(DEMO_MEETING_ID)).status).toBe("rm_approved");
    await api.correctSignal("child_university");
    await api.correctSignal("savings", "500000");
    await api.confirmSummary(DEMO_MEETING_ID, true);
    expect((await api.getTasks()).length).toBeGreaterThan(0);
  });

  it("fast-forwards the call to ended with all cues for wrap-up", async () => {
    await api.reset();
    await api.demoGoto(4);
    const call = await api.getCallState(DEMO_MEETING_ID);
    expect(call.meeting.status).toBe("ended");
    expect(call.cues.map((c) => c.kind).sort()).toEqual([
      "compliance",
      "confusion",
      "opportunity",
      "scam",
      "tone",
    ]);
  });
});

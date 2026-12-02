// @vitest-environment jsdom

import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useLatestRequest } from "@/app/hooks/home/useLatestRequest";

afterEach(cleanup);

describe("useLatestRequest", () => {
  it("invalida una petición anterior y cancela al desmontar", () => {
    const { result, unmount } = renderHook(() => useLatestRequest());
    const first = result.current.begin();
    expect(result.current.isCurrent(first.requestId, first.controller.signal)).toBe(true);
    const second = result.current.begin();
    expect(first.controller.signal.aborted).toBe(true);
    expect(result.current.isCurrent(first.requestId, first.controller.signal)).toBe(false);
    expect(result.current.isCurrent(first.requestId, second.controller.signal)).toBe(false);
    result.current.cancel();
    expect(second.controller.signal.aborted).toBe(true);
    const third = result.current.begin();
    unmount();
    expect(third.controller.signal.aborted).toBe(true);
  });
});

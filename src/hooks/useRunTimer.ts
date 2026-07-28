import { useMemo, useState } from "react";

import { useInterval } from "./useInterval";

export function useRunTimer(startedAt: number | null, isTracking: boolean) {
  const [now, setNow] = useState(Date.now());

  useInterval(
    () => {
      setNow(Date.now());
    },
    isTracking ? 1000 : null
  );

  return useMemo(() => {
    if (!startedAt) {
      return 0;
    }

    return Math.floor((now - startedAt) / 1000);
  }, [now, startedAt]);
}

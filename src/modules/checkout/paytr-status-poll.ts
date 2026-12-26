import type { StoreSiparisSonucDto } from "../../types/api";

export const PAYTR_POLL_INTERVAL_MS = 2000;
export const PAYTR_POLL_MAX_TRIES = 20;

const TERMINAL_PAYTR = new Set(["ODENDI", "BASARISIZ", "SURESI_DOLDU", "INCELEME"]);

function shouldPollPaytrStatus(order: StoreSiparisSonucDto | null): boolean {
  if (!order || order.odemeYontemi !== "PAYTR") return false;
  if (order.odendi) return false;
  return !(order.odemeDurum && TERMINAL_PAYTR.has(order.odemeDurum));
}

export type PaytrPollHandle = {
  stop: () => void;
  tries: () => number;
};

export function startPaytrStatusPoll(options: {
  siparisNo: string;
  takipToken?: string;
  firmaId: number;
  initial: StoreSiparisSonucDto;
  track: (payload: { firmaId: number; siparisNo: string; takipToken?: string }) => Promise<StoreSiparisSonucDto>;
  onUpdate: (order: StoreSiparisSonucDto) => void;
  onUncertain: () => void;
  setIntervalFn?: typeof setInterval;
  clearIntervalFn?: typeof clearInterval;
}): PaytrPollHandle {
  const setIntervalFn = options.setIntervalFn ?? setInterval;
  const clearIntervalFn = options.clearIntervalFn ?? clearInterval;
  let tries = 0;
  let stopped = false;
  let inFlight = false;
  let current = options.initial;

  const stop = () => {
    stopped = true;
    clearIntervalFn(timer);
  };

  const tick = async () => {
    if (stopped || inFlight) return;
    if (!shouldPollPaytrStatus(current) || tries >= PAYTR_POLL_MAX_TRIES) {
      if (tries >= PAYTR_POLL_MAX_TRIES && shouldPollPaytrStatus(current)) {
        options.onUncertain();
      }
      stop();
      return;
    }
    inFlight = true;
    tries += 1;
    try {
      const result = await options.track({
        firmaId: options.firmaId,
        siparisNo: options.siparisNo,
        takipToken: options.takipToken,
      });
      if (stopped) return;
      const merged = { ...current, ...result, takipToken: options.takipToken ?? current.takipToken };
      if (!shouldPollPaytrStatus(current) && shouldPollPaytrStatus(merged)) {
        return;
      }
      current = merged;
      options.onUpdate(current);
      if (!shouldPollPaytrStatus(current)) {
        stop();
        return;
      }
      if (tries >= PAYTR_POLL_MAX_TRIES) {
        options.onUncertain();
        stop();
      }
    } catch {
      if (tries >= PAYTR_POLL_MAX_TRIES) {
        options.onUncertain();
        stop();
      }
    } finally {
      inFlight = false;
    }
  };

  const timer = setIntervalFn(() => {
    void tick();
  }, PAYTR_POLL_INTERVAL_MS);

  return { stop, tries: () => tries };
}

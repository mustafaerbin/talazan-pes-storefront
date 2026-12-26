/**
 * Pure result aggregation for premium matrix verification (regression-tested).
 */

/**
 * @param {object} input
 * @param {boolean} input.documentOk eval/dom acceptance (evalResult.domOk)
 * @param {string[]} input.reasons
 * @param {number|null} input.mainStatus
 * @param {string} input.finalUrl
 * @param {string} input.theme
 * @param {import('./matrix-cell-result.mjs').FailedResponse[]} input.failedResponses
 * @param {string[]} input.consoleErrors
 * @param {object} [input.metrics]
 */
export function aggregateMatrixCellResult(input) {
  const reasons = [...(input.reasons ?? [])];
  let accepted = Boolean(input.documentOk);

  if (input.mainStatus !== 200) {
    accepted = false;
    reasons.push(`main-status:${input.mainStatus ?? "null"}`);
  }
  if (!input.finalUrl?.includes(`/tema-onizleme/${input.theme}`)) {
    accepted = false;
    reasons.push("final-url-mismatch");
  }

  const failed = input.failedResponses ?? [];
  const failed404 = failed.filter((r) => r.status === 404);
  if (failed404.length > 0) {
    accepted = false;
    reasons.push(`failed-responses-404:${failed404.length}`);
  }
  const failed5xx = failed.filter((r) => r.status >= 500);
  if (failed5xx.length > 0) {
    accepted = false;
    reasons.push(`failed-responses-5xx:${failed5xx.length}`);
  }

  const consoleErrors = input.consoleErrors ?? [];
  if (consoleErrors.some((t) => /\b404\b|not found/i.test(t))) {
    accepted = false;
    reasons.push("console-404");
  }

  return {
    accepted,
    reasons: [...new Set(reasons)],
    metrics: input.metrics ?? {},
  };
}

/**
 * @param {object} negativeCase
 * @param {boolean} negativeCase.expectPassWhen probe returns true means control succeeded
 * @param {boolean} probeResult
 * @param {string|null} probeError
 */
export function aggregateNegativeControlResult(negativeCase, probeResult, probeError) {
  if (probeError) {
    return {
      id: negativeCase.id,
      expectPassWhen: negativeCase.expectPassWhen,
      ok: false,
      probeResult: false,
      error: probeError,
    };
  }
  const ok = probeResult === negativeCase.expectPassWhen;
  return {
    id: negativeCase.id,
    expectPassWhen: negativeCase.expectPassWhen,
    probeResult,
    ok,
  };
}
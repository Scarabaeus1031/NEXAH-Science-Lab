(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.A0Base11Address = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const CUBE_SIZE = 11;
  const LAYER_AREA = CUBE_SIZE ** 2;

  function address(n) {
    if (!Number.isSafeInteger(n) || n < 1) throw new RangeError("n must be a positive safe integer");
    const q = n - 1;
    return Object.freeze({
      x: q % CUBE_SIZE,
      y: Math.floor(q / CUBE_SIZE) % CUBE_SIZE,
      z: Math.floor(q / LAYER_AREA),
    });
  }

  return Object.freeze({ CUBE_SIZE, address });
});

// 장을 오갈 때도 편집 전체를 한 세션으로 유지한다. 기록에는 바뀐 값만 남긴다.
(() => {
  function diff(a, b, path = [], out = []) {
    if (a === b) return out;
    if (a && b && typeof a === 'object' && typeof b === 'object' &&
        Array.isArray(a) === Array.isArray(b) && (!Array.isArray(a) || a.length === b.length)) {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], [...path,k], out);
    } else out.push([path, a, b]);
    return out;
  }
  function patch(obj, changes, forward) {
    for (const [path, a, b] of changes) {
      const parent = path.slice(0,-1).reduce((v,k) => v[k], obj);
      const value = forward ? b : a, k = path.at(-1);
      if (value === undefined) delete parent[k]; else parent[k] = structuredClone(value);
    }
  }
  globalThis.editSession = function (get, update) {
    let prev = structuredClone(get()), pos = 0, pending = false, timer;
    const list = [];
    function remember() {
      clearTimeout(timer);
      if (!pending) return;
      const next = structuredClone(get()), changes = diff(prev, next);
      pending = false;
      if (changes.length) {
        list.splice(pos);
        list.push(changes);
        if (list.length > 60) list.shift();
        prev = next; pos = list.length;
      }
      update(pos > 0, pos < list.length);
    }
    return {
      change() {
        pending = true; clearTimeout(timer);
        timer = setTimeout(remember, 700); update(true,false);
      },
      remember,
      move(delta) {
        remember();
        if (pos + delta < 0 || pos + delta > list.length) return false;
        patch(get(), list[delta > 0 ? pos : pos - 1], delta > 0);
        pos += delta; prev = structuredClone(get());
        update(pos > 0, pos < list.length);
        return true;
      }
    };
  };
})();

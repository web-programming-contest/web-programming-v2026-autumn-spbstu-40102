export function maxSlidingWindow(arr, k) {
  if (
    !Array.isArray(arr) ||
    arr.length === 0 ||
    !Number.isInteger(k) ||
    k <= 0 ||
    k > arr.length
  ) {
    return [];
  }
  if (k === 1) {
    return [...arr];
  }

  const n = arr.length;
  const result = new Array(n - k + 1);

  const buf = new Array(k);
  let head = 0;
  let size = 0;

  for (let i = 0; i < n; i++) {
    if (size > 0 && buf[head] <= i - k) {
      head = (head + 1) % k;
      size--;
    }

    while (size > 0 && arr[buf[(head + size - 1) % k]] <= arr[i]) {
      size--;
    }

    buf[(head + size) % k] = i;
    size++;

    if (i >= k - 1) {
      result[i - k + 1] = arr[buf[head]];
    }
  }

  return result;
}

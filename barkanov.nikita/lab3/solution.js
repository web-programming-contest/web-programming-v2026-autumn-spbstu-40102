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

  const result = [];
  const deque = [];
  let head = 0;

  for (let i = 0; i < arr.length; i++) {
    if (head < deque.length && deque[head] < i - k + 1) {
      head++;
    }
    while (head < deque.length && arr[deque[deque.length - 1]] < arr[i]) {
      deque.pop();
    }
    deque.push(i);

    if (i >= k - 1) {
      result.push(arr[deque[head]]);
    }
  }
  return result;
}

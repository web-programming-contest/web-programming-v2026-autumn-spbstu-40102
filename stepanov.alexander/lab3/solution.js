function zipArrays(...arrays) {
  const result = [];

  if (arrays.length === 0) {
    return result;
  }

  for (let i = 0; i < arrays[0].length; i++) {
    const group = [];

    for (let j = 0; j < arrays.length; j++) {
      group.push(arrays[j][i]);
    }

    result.push(group);
  }

  return result;
}

export {zipArrays};

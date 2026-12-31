export function checkRecords(paths, full) {
  const records = paths.map(path => full ? path : [path[0], path.at(-1)]);
  const matchingEnds = records.filter((record, index) => record.at(-1) === paths[index].at(-1)).length;
  const signatures = records.map(record => JSON.stringify(record));
  return { matchingEnds, routesPass: new Set(signatures).size === paths.length };
}

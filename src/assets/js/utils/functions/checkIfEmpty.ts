export function checkIfEmpty(obj: Record<string, any>): any[] | Record<string, any> {
  return Object.values(obj).every((value) => value === "") ? [] : obj;
}

export const getTag = (input: string): string => {
  // debugger;

  let result = input;
  if (input.includes("-")) {
    result = input.replaceAll("-", " ");
  }

  if (result.includes("diy")) {
    result = result.replaceAll("diy", "DIY");
  }

  return result;
};

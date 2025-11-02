export const getBgColorClass = (color: string) => {
  switch (color) {
    case "blue":
      return "bg-lightBlue-550";
    case "cranberry":
      return "bg-cranberry";
    case "teal":
      return "bg-teal";
    default:
      return "";
  }
};

export const getPackageIncludeClass = (include: boolean) => {
  return include
    ? "bg-[url('/assets/images/tick.svg')] bg-no-repeat bg-center"
    : "bg-[url('/assets/images/cross.svg')] bg-no-repeat bg-center";
};

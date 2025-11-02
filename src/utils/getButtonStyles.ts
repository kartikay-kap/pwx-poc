export const getBgColorClass = (color: string) => {
  switch (color) {
    case "blue":
      return "bg-lightBlue-550";
    case "cranberry":
      return "bg-cranberry";
    case "teal":
      return "bg-teal-500";
    default:
      return "";
  }
};

export const getPackageIncludeClass = (include: boolean) => {
  return include
    ? "bg-[url('/assets/images/tick.png')] bg-no-repeat bg-center"
    : "bg-[url('/assets/images/cross.png')] bg-no-repeat bg-center";
};

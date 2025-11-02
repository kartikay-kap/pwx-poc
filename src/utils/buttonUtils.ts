export function getButtonClassesPrimary(theme: string, size: string, className: string) {
  const bgcolor =
    theme === "dark-desktop" ? "bg-cranberry md:bg-white" : theme === "light" ? "bg-cranberry" : "bg-white";
  const textColor =
    theme === "dark-desktop" ? "text-white md:text-cranberry" : theme === "light" ? "text-white" : "text-cranberry";
  const borderColor =
    theme === "dark-desktop"
      ? "border-cranberry md:border-white"
      : theme === "light"
        ? "border-cranberry"
        : "border-white";
  const hoverTextColor = "desk:hover:text-white";
  const hoverBgColor = "desk:hover:bg-cranberry-600";
  const hoverBorderColor = theme === "light" ? "desk:hover:border-cranberry-600" : "desk:hover:border-white";
  const textSize =
    size === "lg" ? "text-base" : size === "sm" ? "text-15" : size === "xs" ? "text-sm leading-[1.4]" : "text-base";
  const paddingSize =
    size === "lg" ? "py-4 px-6" : size === "sm" ? "py-3.5 px-6" : size === "xs" ? "py-2.5 px-4" : "py-3 px-6";

  return [
    "inline-block rounded-full border border-solid text-center align-top font-semibold leading-6 no-underline transition-colors duration-300 ease-linear",
    className,
    bgcolor,
    textColor,
    borderColor,
    hoverTextColor,
    hoverBgColor,
    hoverBorderColor,
    textSize,
    paddingSize,
  ];
}

export function getButtonClassesSecondary(theme: string, size: string, className: string) {
  const bgcolor = theme === "dark-desktop" ? "bg-transparent" : theme === "light" ? "bg-transparent" : "bg-transparent";
  const textColor =
    theme === "dark-desktop" ? "text-darkTeal md:text-white" : theme === "light" ? "text-darkTeal" : "text-white";
  const borderColor =
    theme === "dark-desktop"
      ? "border-darkTeal md:border-white"
      : theme === "light"
        ? "border-darkTeal"
        : "border-white";
  const hoverTextColor = theme === "light" ? "desk:hover:text-white" : "desk:hover:text-darkTeal";
  const hoverBgColor = theme === "light" ? "desk:hover:bg-darkTeal" : "desk:hover:bg-white";
  const hoverBorderColor = theme === "light" ? "desk:hoverborder-darkTeal" : "desk:hover:border-white";

  const textSize =
    size === "lg"
      ? "text-base leading-6"
      : size === "sm"
        ? "text-15 leading-[21px]"
        : size === "xs"
          ? "text-sm leading-[1.4]"
          : "text-15 lg:text-base leading-[1.4]";
  const paddingSize =
    size === "lg"
      ? "py-4 px-6"
      : size === "sm"
        ? "py-3 px-6"
        : size === "xs"
          ? "py-2 px-4"
          : "py-[11.5px] lg:py-3 px-6";

  return [
    "inline-block rounded-full border border-solid text-center align-top font-semibold no-underline transition-colors duration-300 ease-linear",
    className,
    bgcolor,
    textColor,
    borderColor,
    hoverTextColor,
    hoverBgColor,
    hoverBorderColor,
    textSize,
    paddingSize,
  ];
}

export function getButtonClassesTertairy(theme: string, size: string, className: string) {
  const bgcolor = "bg-transparent";
  const textColor =
    theme === "dark-desktop" ? "text-cranberry md:text-white" : theme === "light" ? "text-cranberry" : "text-white";
  const borderColor =
    theme === "dark-desktop"
      ? "border-cranberry md:border-white"
      : theme === "light"
        ? "border-cranberry"
        : "border-white";
  const hoverTextColor = theme !== "light" ? "desklg:hover:text-cranberry" : "desklg:hover:text-white";
  const hoverBgColor = theme !== "light" ? "desklg:hover:bg-white" : "desklg:hover:bg-cranberry-600 ";
  const hoverBorderColor = theme !== "light" ? "desklg:hover:border-white" : "desklg:hover:border-cranberry-600";

  const textSize =
    size === "lg"
      ? "text-base leading-6"
      : size === "sm"
        ? "text-15 leading-[21px]"
        : size === "xs"
          ? "text-sm leading-6"
          : "text-15 lg:text-base leading-[21px]";

  const paddingSize =
    size === "lg" ? "py-4 px-6" : size === "sm" ? "py-3 px-6" : size === "xs" ? "py-2 px-5" : "py-3 px-6";

  return [
    "inline-block rounded-full border border-solid text-center align-top font-semibold  no-underline transition-colors duration-300 ease-linear",
    className,
    bgcolor,
    textColor,
    borderColor,
    hoverTextColor,
    hoverBgColor,
    hoverBorderColor,
    textSize,
    paddingSize,
  ];
}

import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";

type SectionOptions = {
  bg_color: BackgroundColorOptions;
  spacing: SpacingOptions[];
};

type SectionOptionsConfig = {
  bgColorConfig: BackgroundColorOptions;
  spacingConfig: SpacingOptions[];
};

type BackgroundColorOptions =
  | "light"
  | "lightGray"
  | "lightBlue"
  | "tealBlue"
  | "darkBlue"
  | "newLightBlue"
  | "deepBlue"
  | undefined
  | null;

type SpacingOptions =
  | "top-xs"
  | "top-sm"
  | "top-default"
  | "top-lg"
  | "top-none"
  | "bottom-xs"
  | "bottom-sm"
  | "bottom-default"
  | "bottom-lg"
  | "bottom-none";

type TopSpacingOptions = "top-xs" | "top-sm" | "top-md" | "top-default" | "top-lg" | "top-none";

type BottomSpacingOptions = "bottom-xs" | "bottom-sm" | "bottom-md" | "bottom-default" | "bottom-lg" | "bottom-none";

//* Return all section option to a single object
export const getSectionOptionsValues = (options: SectionOptions[]): SectionOptionsConfig | undefined => {
  if (options === undefined || options.length === 0) {
    return undefined;
  }

  const sectionOption = options[0];

  const { bg_color, spacing } = sectionOption;

  return {
    bgColorConfig: bg_color,
    spacingConfig: spacing,
  };
};

//* Handle background color
export const getBackgroundColor = (color: BackgroundColorOptions) => {
  const bgVariants = cva("", {
    variants: {
      color: {
        light: "theme-light",
        lightGray: "theme-gray",
        background: "theme-background",
        tealBlue: "theme-teal-blue",
        lightBlue: "theme-light-blue",
        darkBlue: "theme-dark-blue",
        deepBlue: "theme-deep-blue",
        newLightBlue: "theme-new-light-blue",
      },
    },
    defaultVariants: {
      color: "light",
    },
  });

  return twMerge(
    bgVariants({
      color,
    }),
  );
};

//* Handle padding options
const hasSameName = (spacingArray: SpacingOptions[]) => {
  if (spacingArray.length === 0) return;

  const firstName = spacingArray[0].split("-")[0];
  return spacingArray.every((item) => item.split("-")[0] === firstName);
};

const reorderSpacing = (spacingArray: SpacingOptions[]) => {
  if (spacingArray.length === 0) return;

  const hierarchyOrder = ["none", "lg", "default", "md", "sm", "xs"];

  spacingArray.sort((a, b) => {
    const sizeA = a.split("-")[1];
    const sizeB = b.split("-")[1];

    return hierarchyOrder.indexOf(sizeA) - hierarchyOrder.indexOf(sizeB);
  });

  return spacingArray;
};

const finalSpacingArray = (spacingArray: SpacingOptions[]): SpacingOptions[] | null | undefined => {
  if (spacingArray === undefined || spacingArray.length === 0) {
    return null;
  }

  let spacingOptions = null;

  const checkSpacings = hasSameName(spacingArray);

  if (checkSpacings) {
    const reOrderedSpacings = reorderSpacing(spacingArray);
    if (Array.isArray(reOrderedSpacings) && reOrderedSpacings.length > 0) {
      spacingOptions = [reOrderedSpacings[0]];
    }
  } else {
    spacingOptions = [...spacingArray];
  }

  return spacingOptions;
};

function handleTopSpacing(item: TopSpacingOptions) {
  const topSpacingVariants = cva("", {
    variants: {
      topSpacing: {
        "top-xs": "pt-10",
        "top-sm": "pt-[30px] md:pt-[60px]",
        "top-md": "pt-70",
        "top-default": "pt-70 md:pt-120", // 70px for mobile and 120px for desktop
        "top-lg": "pt-100",
        "top-none": "pt-0",
      },
    },
  });

  const topSpacingClass = topSpacingVariants({ topSpacing: item });
  return topSpacingClass;
}

function handleBottomSpacing(item: BottomSpacingOptions) {
  const bottomSpacingVariants = cva("", {
    variants: {
      bottomSpacing: {
        "bottom-xs": "pb-10",
        "bottom-sm": "pb-[30px] md:pb-[60px]",
        "bottom-md": "pb-70",
        "bottom-default": "pb-70 md:pb-120",
        "bottom-lg": "pb-100",
        "bottom-none": "pb-0",
      },
    },
  });

  const bottomSpacingClass = bottomSpacingVariants({ bottomSpacing: item });
  return bottomSpacingClass;
}

const getFinalSpacingClass = (spacingArray: SpacingOptions[]): string[] => {
  let typeMappings = {
    top: handleTopSpacing,
    bottom: handleBottomSpacing,
  };

  const computedClasses = [];
  for (const item of spacingArray) {
    const [type] = item.split("-");

    if (typeMappings.hasOwnProperty(type) && (type === "top" || type === "bottom")) {
      const result = typeMappings[type](item);
      computedClasses.push(result);
    }
  }

  return computedClasses;
};

export const getPaddingClass = (spacingArray: SpacingOptions[], enableDefaultTopPadding: boolean) => {
  let spacingOptions = null;

  if (spacingArray.length === 0) {
    spacingOptions = ["bottom-none"];
  } else {
    if (enableDefaultTopPadding && spacingArray && Array.isArray(spacingArray)) {
      spacingArray.push("top-sm");
    }

    const sortedSpacingArray = finalSpacingArray(spacingArray);
    if (sortedSpacingArray) {
      spacingOptions = getFinalSpacingClass(sortedSpacingArray);
      return spacingOptions.join(" ");
    }
  }

  return spacingOptions ? spacingOptions.join(" ") : "";
};

// Final composable to compute all options
export const getSectionOptions = (options: SectionOptions[], enableDefaultTopPadding = false) => {
  const sectionOptions = options;
  let bgClass = "";

  //* GET all available options in a structured object for options
  const sectionOptionsConfig = getSectionOptionsValues(sectionOptions);

  if (sectionOptionsConfig !== undefined) {
    if (sectionOptionsConfig.bgColorConfig && sectionOptionsConfig.bgColorConfig?.length) {
      bgClass = getBackgroundColor(sectionOptionsConfig.bgColorConfig);
    }
    const paddingClass =
      sectionOptionsConfig.spacingConfig !== undefined
        ? getPaddingClass(sectionOptionsConfig.spacingConfig, enableDefaultTopPadding)
        : "";

    return {
      bgClass: bgClass,
      paddingClass: paddingClass,
    };
  }

  return {
    bgClass: "",
    paddingClass: "",
  };
};

import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";

import type { VariantProps } from "class-variance-authority";
export type HeadingTextProps = VariantProps<typeof headingVariants>;

const headingVariants = cva("leading-120", {
  variants: {
    size: {
      "7xl": "text-[26px] md:text-[40px] leading-120",
      "6xl": "text-[32px] md:text-[44px] leading-120",
      "5xl": "text-[26px] md:text-[36px] leading-120",
      "4xl": "text-xl md:text-[26px] leading-120",
      "3xl": "text-xl md:text-[22px] leading-120",
      "2xl": "text-lg md:text-xl leading-120",
      xl: "text-base md:text-lg leading-120",
      lg: "text-lg leading-120",
      base: "md:text-base text-15 leading-120",
      xxs: "text-xxs leading-120",
    },
    spacing: {
      default: "mb-6 last:mb-0",
      md: "mb-4",
      sm: "mb-2.5",
      xs: "mb-2",
      none: "mb-0",
    },
  },
  compoundVariants: [],
  defaultVariants: {
    size: "4xl",
    spacing: "default",
  },
});

export const getHeadingClasses = ({ size, spacing }: HeadingTextProps) => {
  return twMerge(
    headingVariants({
      size,
      spacing,
    }),
  );
};

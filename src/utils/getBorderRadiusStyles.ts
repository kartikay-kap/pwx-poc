import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";

import type { VariantProps } from "class-variance-authority";
export type BorderRadiusVariantsProps = VariantProps<typeof borderRadiusVariants>;

const borderRadiusVariants = cva("", {
  variants: {
    size: {
      lg: "",
      md: "",
      sm: "",
      xs: "",
    },
    position: {
      tl: "",
      tr: "",
      bl: "",
      br: "",
    },
    style: {},
  },
  compoundVariants: [
    {
      size: "lg",
      position: "tl",
      class: "rounded-tl-30 xl:rounded-tl-75",
    },
    {
      size: "lg",
      position: "tr",
      class: "rounded-tr-30 xl:rounded-tr-75",
    },
    {
      size: "lg",
      position: "br",
      class: "rounded-br-30 xl:rounded-br-75",
    },
    {
      size: "lg",
      position: "bl",
      class: "rounded-bl-30 xl:rounded-bl-75",
    },
    {
      size: "md",
      position: "tl",
      class: "rounded-tl-30 xl:rounded-tl-50",
    },
    {
      size: "md",
      position: "tr",
      class: "rounded-tr-30 xl:rounded-tr-50",
    },
    {
      size: "md",
      position: "br",
      class: "rounded-br-30 xl:rounded-br-50",
    },
    {
      size: "md",
      position: "bl",
      class: "rounded-bl-30 xl:rounded-bl-50",
    },
    {
      size: "sm",
      position: "tl",
      class: "rounded-tl-30",
    },
    {
      size: "sm",
      position: "tr",
      class: "rounded-tr-30",
    },
    {
      size: "sm",
      position: "br",
      class: "rounded-br-30",
    },
    {
      size: "sm",
      position: "bl",
      class: "rounded-bl-30",
    },
    {
      size: "xs",
      position: "tl",
      class: "rounded-tl-6 xl:rounded-tl-20",
    },
    {
      size: "xs",
      position: "tr",
      class: "rounded-tr-6 xl:rounded-tr-20",
    },
    {
      size: "xs",
      position: "br",
      class: "rounded-br-6 xl:rounded-br-20",
    },
    {
      size: "xs",
      position: "bl",
      class: "rounded-bl-6 xl:rounded-bl-20",
    },
  ],
  defaultVariants: {},
});

export const getBorderRadiusClass = ({ size, position }: BorderRadiusVariantsProps) => {
  return twMerge(borderRadiusVariants({ size, position }));
};

type responsiveSmall = {
  slideToShow: number;
  peek: boolean;
  isFixedWidth?: boolean;
  width?: number;
  gap?: number;
};

type responsiveOptions = {
  large?: responsiveSmall;
  medium?: responsiveSmall;
  small?: responsiveSmall;
};

type responsiveMain = {
  slideGap: number;
  peekValue: number;
  responsiveOptions: responsiveOptions;
};

type carouselConfig = {
  itemsNo: number;
  enableDots: boolean;
  enableArrows: boolean;
  responsive: responsiveMain;
  arrowClass: string;
};

export const getCarouselStyling = (itemsCount: number, config: carouselConfig) => {
  let options: responsiveMain = config.responsive;
  let largeResponsiveValue = "";
  let mediumResponsiveValue = "";
  let smallResponsiveValue = "";
  let fitHiddenPrefix = "";
  let carouselGap = options.slideGap ? options.slideGap : 0;
  let carouselPeek = options.peekValue ? options.peekValue : 0;
  let largeResponsiveGap = 0;
  let mediumResponsiveGap = 0;
  let smallResponsiveGap = 0;

  for (let option in options.responsiveOptions) {
    const responsiveValue: responsiveSmall = options.responsiveOptions[option];

    let tempGap = responsiveValue?.gap ? responsiveValue?.gap : options?.slideGap ? options?.slideGap : 0;

    let deductValue = carouselGap - parseFloat(carouselGap / responsiveValue.slideToShow).toFixed(2);
    if (responsiveValue.peek && itemsCount > responsiveValue.slideToShow) {
      deductValue = options.peekValue + tempGap;
    }

    let areaPercentage: string = `calc(${parseFloat(100 / responsiveValue.slideToShow).toFixed(2)}% - ${deductValue}px)`;

    if (option === "large") {
      largeResponsiveGap = tempGap;

      carouselGap = largeResponsiveGap;

      if (responsiveValue.isFixedWidth && responsiveValue.width) {
        largeResponsiveValue = `0 0 ${responsiveValue.width}px`;
        continue;
      }
      largeResponsiveValue = `0 0 ${areaPercentage}`;
    } else if (option === "medium") {
      mediumResponsiveGap = tempGap;

      carouselGap = mediumResponsiveGap;

      if (responsiveValue.isFixedWidth && responsiveValue.width) {
        mediumResponsiveValue = `0 0 ${responsiveValue.width}px`;
        continue;
      }
      mediumResponsiveValue = `0 0 ${areaPercentage}`;
    } else {
      smallResponsiveGap = tempGap;
      carouselGap = smallResponsiveGap;

      if (responsiveValue.isFixedWidth && responsiveValue.width) {
        smallResponsiveValue = `0 0 ${responsiveValue.width}px`;
        continue;
      }
      smallResponsiveValue = `0 0 ${areaPercentage}`;
    }
  }
  return {
    largeResponsiveValue,
    mediumResponsiveValue,
    smallResponsiveValue,
    carouselGap,
    fitHiddenPrefix,
    largeResponsiveGap,
    mediumResponsiveGap,
    smallResponsiveGap,
  };
};

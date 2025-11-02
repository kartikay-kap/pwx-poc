import type { CarouselCard } from "~/types/carousel";

export type NewsFilterLayout = {
  columnClass: string;
  data: {
    blok: CarouselCard;
    properties: CardProperties;
  };
};

function returnSinglePush(data: any): NewsFilterLayout {
  return {
    columnClass: "col-span-12",
    data: {
      blok: data,
      properties: {
        isTwoCol: false,
        aspectRatio: "1 / 1",
      },
    },
  };
}
function returnHalfPush(data: any): NewsFilterLayout {
  return {
    columnClass: "col-span-8",
    data: {
      blok: data,
      properties: {
        isTwoCol: true,
        aspectRatio: "800 / 384",
      },
    },
  };
}
function returnThreePush(data: any): NewsFilterLayout {
  return {
    columnClass: "col-span-4",
    data: {
      blok: data,
      properties: {
        isTwoCol: true,
        aspectRatio: "1 / 1",
      },
    },
  };
}

export const getNewsFilterStyles = (items: CarouselCard[]): NewsFilterLayout[] => {
  const layout: NewsFilterLayout[] = [];
  for (let i = 0; i < items.length; i++) {
    if (items.length === 1) {
      layout.push(returnSinglePush(items[i]));
    } else if (items.length === 2) {
      if (i === 0) {
        layout.push(returnHalfPush(items[i]));
      } else {
        layout.push(returnThreePush(items[i]));
      }
    } else if (items.length === 3) {
      layout.push(returnThreePush(items[i]));
    } else if (items.length > 3 && items.length < 7) {
      if (i === 0) {
        layout.push(returnSinglePush(items[i]));
      } else if (i > 0 && i < 4) {
        layout.push(returnThreePush(items[i]));
      } else if (i === 4) {
        layout.push(returnHalfPush(items[i]));
      } else {
        layout.push(returnThreePush(items[i]));
      }
    } else if (items.length >= 7) {
      if (i === 0) {
        layout.push(returnSinglePush(items[i]));
      } else if (i > 0 && i < 4) {
        layout.push(returnThreePush(items[i]));
      } else if (i === 4) {
        layout.push(returnHalfPush(items[i]));
      } else if (i === 5) {
        layout.push(returnThreePush(items[i]));
      } else {
        // prev All
        const remaining = items.length - 7;
        if (remaining === 0) {
          layout.push(returnSinglePush(items[i]));
        } else if (remaining === 1) {
          if (i === 6) {
            layout.push(returnHalfPush(items[i]));
          } else {
            layout.push(returnThreePush(items[i]));
          }
        } else if (remaining === 2) {
          layout.push(returnThreePush(items[i]));
        } else if (remaining === 3) {
          if (i === 9) {
            layout.push(returnSinglePush(items[i]));
          } else {
            layout.push(returnThreePush(items[i]));
          }
        } else if (remaining >= 4) {
          if (i === 9) {
            layout.push(returnThreePush(items[i]));
          } else if (i === 10) {
            layout.push(returnHalfPush(items[i]));
          } else if ((i > 5 && i < 9) || i > 10) {
            layout.push(returnThreePush(items[i]));
          }
        }
      }
    }
  }

  return layout;
};

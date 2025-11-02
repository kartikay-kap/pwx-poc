import { useStoryblokApi } from "@storyblok/astro";
import { useStoryblokFetchData } from "~/utils/storyblok/fetchStoryblokStories";

interface CategoryData {
  id: number;
  image: string;
  isFeatured: boolean;
}

const getCategoryData = async()=>{
  try{
    const stories: CategoryData[] = await useStoryblokFetchData({
      starts_with: `${import.meta.env.PUBLIC_CONTENT_REGION}/product-category`,
    });
    
    return [];
  } catch(error) {
    console.log(error);
    return error;
  }
  
} 

export { getCategoryData };
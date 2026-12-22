import type { Metadata } from "next";
import { HomeContent } from "@/components/pages/HomeContent";

export const metadata: Metadata = {
  title:
    "图解ML · Visual ML — Learn Machine Learning by Seeing, Exploring and Asking",
};

export default function HomePage() {
  return <HomeContent />;
}

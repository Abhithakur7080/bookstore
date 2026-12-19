import {
  useGetFeaturedBooksQuery,
  useGetNewArrivalsQuery,
  useGetPopularBooksQuery,
} from "@/services/book.service";
import CategoryStrip from "@/components/home/CategoryStrip";
import PromoCarousel from "@/components/home/PromoCarousel";
import DealsAdGrid from "@/components/home/DealsAdGrid";
import SplitAdBanner from "@/components/home/SplitAdBanner";
import RecentlyViewedSection from "@/components/home/RecentlyViewedSection";
import BooksSlider from "@/components/home/BooksSlider";
import Hero from "@/components/home/Hero";
import AboutSection from "@/components/home/AboutSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import CookiesBanner from "@/components/home/CookieBanner";

const Home = () => {
  const { data: newArrivalsData, isLoading: loadingNew } =
    useGetNewArrivalsQuery();
  const { data: featuredBooksData, isLoading: loadingFeatured } =
    useGetFeaturedBooksQuery();
  const { data: popularBooksData, isLoading: loadingPopular } =
    useGetPopularBooksQuery();

  const newArrivals = newArrivalsData?.books ?? [];
  const featuredBooks = featuredBooksData?.books ?? [];
  const popularBooks = popularBooksData?.books ?? [];

  return (
    <div className="min-h-screen">
      {/* Amazon / Flipkart-style Top Category Strip + Full-Width Promo Carousel */}
      <CategoryStrip />
      <PromoCarousel />

      {/* Curated Editorial Hero */}
      <Hero />

      {/* Recently Visited Books (synced via localStorage) */}
      <RecentlyViewedSection />

      {/* Merchandising Deal Cards + Copyable Promo Codes */}
      <DealsAdGrid />

      <BooksSlider
        books={newArrivals}
        title="New Arrivals"
        slogan="Fresh editions added to our shelves this week"
        loading={loadingNew}
        viewAllParams="sort=publishedDate_desc&page=1"
      />
      <BooksSlider
        books={featuredBooks}
        title="Featured Books"
        slogan="Editorially handpicked titles worth your time"
        loading={loadingFeatured}
        viewAllParams="isFeatured=true&page=1"
      />

      {/* Mid-page Split Campaign Banners */}
      <SplitAdBanner />

      <BooksSlider
        books={popularBooks}
        title="Popular Books"
        slogan="Reader favorites and trending bestsellers"
        loading={loadingPopular}
        viewAllParams="sort=popular&page=1"
      />

      <AboutSection />
      <FeaturesSection />
      <CookiesBanner />
    </div>
  );
};

export default Home;

/* eslint-disable react-refresh/only-export-components */
import { Suspense } from "react";
import { Await, useLoaderData } from "react-router";
import { Link } from "react-router";
import { TitleHomeCard } from "@/components/TitleHomeCard";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { SiteMeta, TitleRecord } from "@/lib/types";
import { loadSiteData } from "@/lib/load-site-data";
import { filterAndSortTitles } from "@/lib/filter-and-sort";
import { createDefaultFilters, stateToSearchParams } from "@/lib/data-table-url";
import { genreLabel } from "@/lib/genres";
import type { DataTableState } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft } from "lucide-react";
import { faNumber } from "@/lib/utils";

type HomeData = {
  meta: SiteMeta;
  recentYearQuery: string;
  newlyAdded: TitleRecord[];
  updatedMovies: TitleRecord[];
  updatedSeries: TitleRecord[];
  section1: TitleRecord[];
  section2: TitleRecord[];
  genreSections: Array<{ genre: string; items: TitleRecord[]; moreTo: string }>;
};

export function clientLoader() {
  const siteData: Promise<HomeData> = loadSiteData().then((site) => {
    const meta = site.meta;
    const currentYear = meta.max_year;
    const recentYearRange = {
      low: Math.max(meta.min_year, currentYear - 5),
      high: currentYear,
    };
    const recentYearQuery = `year=${recentYearRange.low}-${recentYearRange.high}`;

    function stateFor(
      filters: Partial<DataTableState["filters"]>,
    ): DataTableState {
      const base = createDefaultFilters(meta);
      return {
        filters: { ...base, ...filters },
        sort: { type: "most-vote", label: "بیش‌ترین‌ رای" },
        pageination: { page: 1, pageSize: 6 },
      };
    }

    const newlyAdded = filterAndSortTitles(
      site, stateFor({ new_added: true, year_range: recentYearRange }),
    ).slice(0, 9);
    const updatedMovies = filterAndSortTitles(
      site, stateFor({ updated: true, list_type: ["movie"], year_range: recentYearRange }),
    ).slice(0, 9);
    const updatedSeries = filterAndSortTitles(
      site, stateFor({ updated: true, list_type: ["series"], year_range: recentYearRange }),
    ).slice(0, 9);
    const yearFilter = { year_range: { low: currentYear, high: currentYear } };
    const section1State = stateFor({ ...yearFilter, list_type: ["movie"] });
    const section1 = filterAndSortTitles(site, section1State).slice(0, 9);

    const section2State = stateFor({ ...yearFilter, list_type: ["series"] });
    const section2 = filterAndSortTitles(site, section2State).slice(0, 9);

    const decadeYearRange = {
      low: Math.max(meta.min_year, currentYear - 10),
      high: currentYear,
    };
    const availableGenres = [...new Set(meta.all_genres)];
    const genreSections: HomeData["genreSections"] = [];

    while (genreSections.length < 3 && availableGenres.length > 0) {
      const index = Math.floor(Math.random() * availableGenres.length);
      const [genre] = availableGenres.splice(index, 1);
      const state = stateFor({
        year_range: decadeYearRange,
        genres: [genre],
      });
      state.sort = { type: "most-score", label: "بیش‌ترین‌ امتیاز" };
      const defaultVotes = state.filters.imdb_votes_range;
      state.filters.imdb_votes_range = {
        low: 50000,
        high: defaultVotes.high,
      };

      let items = filterAndSortTitles(site, state).slice(0, 9);
      if (items.length === 0) {
        state.filters.imdb_votes_range = defaultVotes;
        items = filterAndSortTitles(site, state).slice(0, 9);
      }
      if (items.length === 0) continue;

      genreSections.push({
        genre,
        items,
        moreTo: `/archive?${stateToSearchParams(state, meta)}`,
      });
    }

    return { meta, recentYearQuery, newlyAdded, updatedMovies, updatedSeries, section1, section2, genreSections };
  });
  return { siteData };
}

clientLoader.hydrate = true;

function Section({
  title,
  items,
  moreTo,
}: {
  title: string;
  items: TitleRecord[];
  moreTo: string;
}) {
  return (
    <section className="flex flex-col gap-3 pb-6">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-bold sm:text-xl">{title}</h2>
        <Button asChild variant={"link"}>
          <Link to={moreTo}>
            <span className="relative bottom-0.5">بیشتر</span>
            <ChevronLeft size={16} />
          </Link>
        </Button>
      </header>
      <Carousel
        opts={{
          align: "start",
          direction: "rtl",
          loop: true,
        }}
        className="relative w-full px-9 sm:px-12"
      >
        <CarouselContent className="-ms-3 sm:-ms-4">
          {items.map((t) => (
            <CarouselItem
              key={t.imdb_code}
              className="basis-1/2 ps-3 sm:basis-1/3 sm:ps-4 md:basis-1/4 lg:basis-1/5 xl:basis-1/6 2xl:basis-[14.285%]"
            >
              <TitleHomeCard data={t} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-start-1 z-10 size-8 border bg-background/90 shadow-sm backdrop-blur-xs hover:bg-background sm:start-0 sm:size-9" />
        <CarouselNext className="-end-1 z-10 size-8 border bg-background/90 shadow-sm backdrop-blur-xs hover:bg-background sm:end-0 sm:size-9" />
      </Carousel>
    </section>
  );
}

export default function HomeRoute() {
  const { siteData } = useLoaderData() as { siteData: Promise<HomeData> };
  return (
    <>
      <title>خانه | موویز | دانلود فیلم و سریال</title>
      <Suspense
        fallback={
          <main className="mx-auto min-h-[calc(100vh-80px)] w-full max-w-[1664px] min-w-0 px-4 py-4 sm:px-6 sm:py-6" />
        }
      >
        <Await resolve={siteData}>
          {(data: HomeData) => (
            <main className="mx-auto min-h-[calc(100vh-80px)] w-full max-w-[1664px] min-w-0 px-4 py-5 md:px-5 md:py-6">
              <Section
                title="جدید اضافه شده"
                items={data.newlyAdded}
                moreTo={`/archive?new-added=true&${data.recentYearQuery}&sort=most-vote`}
              />
              {data.updatedMovies.length > 0 && (
                <Section
                  title="فیلم‌های آپدیت شده"
                  items={data.updatedMovies}
                  moreTo={`/archive?updated=true&type=movie&${data.recentYearQuery}&sort=most-vote`}
                />
              )}
              {data.updatedSeries.length > 0 && (
                <Section
                  title="سریال‌های آپدیت شده"
                  items={data.updatedSeries}
                  moreTo={`/archive?updated=true&type=series&${data.recentYearQuery}&sort=most-vote`}
                />
              )}
              <Section
                title={`فیلم‌های ${data.meta.max_year}`}
                items={data.section1}
                moreTo={`/archive?type=movie&year=${data.meta.max_year}-${data.meta.max_year}`}
              />
              <Section
                title={`سریال‌های ${data.meta.max_year}`}
                items={data.section2}
                moreTo={`/archive?type=series&year=${data.meta.max_year}-${data.meta.max_year}`}
              />
              {data.genreSections.map(({ genre, items, moreTo }) => (
                <Section
                  key={genre}
                  title={`برترین‌های ${genreLabel(genre)} دهه اخیر`}
                  items={items}
                  moreTo={moreTo}
                />
              ))}

              <section className="mt-4 mb-8 flex flex-row items-center justify-between gap-4 rounded-2xl border bg-muted p-3 sm:p-6">
                <div className="flex flex-col gap-1">
                  <h2 className="text-xl font-bold">همه فیلم‌ها و سریال‌ها</h2>
                  <p className="text-sm text-muted-foreground">
                    دسته بندی‌، فیلتر و دسترسی به آرشیو کامل
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="outline">{`${faNumber(data.meta.movies_num)} فیلم`}</Badge>
                    <Badge variant="secondary">{`${faNumber(data.meta.series_num)} سریال`}</Badge>
                  </div>
                </div>
                <Button asChild className="rounded-full">
                  <Link to="/archive">
                    <span className="relative bottom-0.5">ورود به آرشیو</span>
                    <ChevronLeft size={16} />
                  </Link>
                </Button>
              </section>
            </main>
          )}
        </Await>
      </Suspense>
    </>
  );
}

"use client";

import { getProjectsByType } from "@/app/_lib/projects";
import Project from "./Project";

import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function ProjektCarousel() {
  const filteredProjects = getProjectsByType("code");

  return (
    <div className="relative">
      <div className="swiper-custom-pagination mb-4 flex justify-center gap-1" />
      <Swiper
        modules={[Navigation, Pagination, A11y]}
        spaceBetween={0}
        slidesPerView={1}
        navigation={true}
        pagination={{ clickable: true, el: ".swiper-custom-pagination" }}
      >
        {filteredProjects.map((project) => (
          <SwiperSlide key={project.id}>
            <Project project={project} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

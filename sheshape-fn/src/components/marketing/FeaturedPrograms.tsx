"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Clock, Dumbbell, Users, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { programService } from "@/services/programService";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import type { GymProgram } from "@/types/models";

// Animation variants for staggered card animations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
    },
  },
};

// Function to get badge color based on level
const getLevelColor = (level: string) => {
  switch (level.toLowerCase()) {
    case "beginner":
      return "bg-green-100 text-green-800 hover:bg-green-200";
    case "intermediate":
      return "bg-blue-100 text-blue-800 hover:bg-blue-200";
    case "advanced":
      return "bg-purple-100 text-purple-800 hover:bg-purple-200";
    default:
      return "bg-neutral-100 text-neutral-800 hover:bg-neutral-200";
  }
};

export function FeaturedPrograms() {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [programs, setPrograms] = useState<GymProgram[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch all programs from the database
        const response = await programService.getPrograms({
          page: 1,
          limit: 3, // Only get the latest 3 programs
          sort: "newest", // Sort by newest first
        });

        setPrograms(response.programs);
      } catch (err) {
        console.error("Error fetching featured programs:", err);
        setError("Failed to load programs");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  if (isLoading) {
    return (
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Featured Programs
            </h2>
            <p className="text-neutral-600 max-w-3xl mx-auto">
              Discover our most popular fitness programs designed specifically
              for women to help you achieve your health and wellness goals.
            </p>
          </div>
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Featured Programs
            </h2>
            <p className="text-neutral-600 max-w-3xl mx-auto">
              Discover our most popular fitness programs designed specifically
              for women to help you achieve your health and wellness goals.
            </p>
          </div>
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </div>
        </div>
      </section>
    );
  }

  if (programs.length === 0) {
    return (
      <section className="bg-white py-16 md:py-24">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Featured Programs
            </h2>
            <p className="text-neutral-600 max-w-3xl mx-auto">
              Discover our most popular fitness programs designed specifically
              for women to help you achieve your health and wellness goals.
            </p>
          </div>
          <div className="text-center py-12">
            <p className="text-neutral-600 mb-4">
              No programs available at the moment.
            </p>
            <Button asChild>
              <Link href="/programs">View All Programs</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Featured Programs
          </h2>
          <p className="text-neutral-600 max-w-3xl mx-auto">
            Discover our most popular fitness programs designed specifically for
            women to help you achieve your health and wellness goals.
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {programs.map((program) => (
            <motion.div
              key={program.id}
              variants={cardVariants}
              onMouseEnter={() => setHoveredId(program.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <Card className="h-full overflow-hidden transition-all duration-300 hover:shadow-lg">
                <div className="aspect-[16/9] relative overflow-hidden">
                  <Image
                    src={program.imageUrl || "/images/programs/default.jpg"}
                    alt={program.title}
                    fill
                    className={`object-cover transition-transform duration-500 ${
                      hoveredId === program.id ? "scale-110" : "scale-100"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <Badge
                    variant="outline"
                    className={`absolute top-3 left-3 ${getLevelColor(
                      program.difficultyLevel
                    )}`}
                  >
                    {program.difficultyLevel.charAt(0) +
                      program.difficultyLevel.slice(1).toLowerCase()}
                  </Badge>
                </div>
                <CardHeader className="pt-5 pb-0">
                  <CardTitle className="text-lg font-semibold line-clamp-1">
                    {program.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="py-3">
                  <p className="text-sm text-neutral-600 line-clamp-2 mb-3">
                    {program.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{program.durationDays} days</span>
                    </div>
                    <div className="flex items-center">
                      <Dumbbell className="w-4 h-4 mr-1" />
                      <span>{program.difficultyLevel}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 pb-5 flex justify-between items-center">
                  <div className="font-bold text-lg text-primary">
                    {formatPrice(program.price)}
                  </div>
                  <Button asChild variant="outline" size="sm" className="group">
                    <Link href={`/programs/${program.id}`}>
                      View Details
                      <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <div className="text-center mt-10">
          <Button asChild size="lg">
            <Link href="/programs">View All Programs</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

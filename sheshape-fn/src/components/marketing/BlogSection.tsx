"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { formatDate, extractTextFromMarkdown } from "@/lib/utils";
import { blogService } from "@/services/blogService";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import type { BlogPost } from "@/types/blog";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
    },
  },
};

export function BlogPreview() {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogPosts = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Fetch the latest 3 published blog posts
        const posts = await blogService.getFeaturedPosts(3);
        setBlogPosts(posts);
      } catch (err) {
        console.error("Error fetching blog posts:", err);
        setError("Failed to load blog posts");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogPosts();
  }, []);

  // Function to get badge color based on category
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "fitness":
        return "bg-primary/10 text-primary";
      case "nutrition":
        return "bg-green-100 text-green-800";
      case "wellness":
        return "bg-accent2/20 text-accent2-900";
      case "motivation":
        return "bg-accent1/20 text-accent1-800";
      default:
        return "bg-neutral-100 text-neutral-800";
    }
  };

  // Calculate read time based on content length
  const calculateReadTime = (content: string): string => {
    const wordsPerMinute = 200;
    const textContent = extractTextFromMarkdown(content);
    const wordCount = textContent.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  };

  // Extract excerpt from content
  const getExcerpt = (content: string, maxLength: number = 150): string => {
    const textContent = extractTextFromMarkdown(content);
    if (textContent.length <= maxLength) return textContent;
    return textContent.substring(0, maxLength).trim() + "...";
  };

  if (isLoading) {
    return (
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Latest from Our Blog
            </h2>
            <p className="text-neutral-600 max-w-3xl mx-auto">
              Expert advice, tips, and insights for your fitness journey and
              overall wellness.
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
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Latest from Our Blog
            </h2>
            <p className="text-neutral-600 max-w-3xl mx-auto">
              Expert advice, tips, and insights for your fitness journey and
              overall wellness.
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

  if (blogPosts.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-neutral-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Latest from Our Blog
            </h2>
            <p className="text-neutral-600 max-w-3xl mx-auto">
              Expert advice, tips, and insights for your fitness journey and
              overall wellness.
            </p>
          </div>
          <div className="text-center py-12">
            <p className="text-neutral-600 mb-4">
              No blog posts available at the moment.
            </p>
            <Button asChild>
              <Link href="/blog">View All Posts</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24 bg-neutral-50">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Latest from Our Blog
          </h2>
          <p className="text-neutral-600 max-w-3xl mx-auto">
            Expert advice, tips, and insights for your fitness journey and
            overall wellness.
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {blogPosts.map((post) => (
            <motion.div
              key={post.id}
              variants={itemVariants}
              onMouseEnter={() => setHoveredId(post.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <Card className="h-full overflow-hidden transition-all duration-300 hover:shadow-lg bg-white">
                <div className="aspect-[16/9] relative overflow-hidden">
                  <Image
                    src={post.imageUrl || "/images/blog/default.jpg"}
                    alt={post.title}
                    fill
                    className={`object-cover transition-transform duration-500 ${
                      hoveredId === post.id ? "scale-110" : "scale-100"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <Badge
                    className={`absolute top-3 left-3 ${getCategoryColor(
                      post.category
                    )}`}
                  >
                    {post.category}
                  </Badge>
                </div>

                <CardContent className="p-5">
                  <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-neutral-600 line-clamp-3 mb-4">
                    {getExcerpt(post.content)}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-neutral-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>
                        {formatDate(post.publishedAt || post.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{calculateReadTime(post.content)}</span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="p-5 pt-0">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center">
                      {post.author?.profile?.profilePictureUrl ? (
                        <Image
                          src={post.author.profile.profilePictureUrl}
                          alt={post.author.username}
                          width={32}
                          height={32}
                          className="rounded-full mr-2"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-2">
                          <span className="text-primary text-xs font-semibold">
                            {post.author?.username?.charAt(0).toUpperCase() ||
                              "A"}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-medium">
                          {post.author?.profile?.firstName &&
                          post.author?.profile?.lastName
                            ? `${post.author.profile.firstName} ${post.author.profile.lastName}`
                            : post.author?.username || "Anonymous"}
                        </p>
                      </div>
                    </div>
                    <Button asChild variant="ghost" size="sm" className="group">
                      <Link href={`/blog/${post.id}`}>
                        Read
                        <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <div className="text-center mt-10">
          <Button asChild size="lg">
            <Link href="/blog">View All Posts</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

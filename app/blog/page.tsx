import { Metadata } from "next";

import { allBlogs } from "@/data/content";
import siteMetadata from "@/data/siteMetadata";
import Page from "@/components/Page";

import PostList, { POSTS_PER_PAGE } from "@/components/PostList";

export const metadata: Metadata = {
  title: `Blog | ${siteMetadata.title}`,
};

const Blog = () => {
  const initialDisplayPosts = allBlogs.slice(0, POSTS_PER_PAGE);
  const pagination = {
    currentPage: 1,
    totalPages: Math.ceil(allBlogs.length / POSTS_PER_PAGE),
  };

  return (
    <Page title="Blog">
      <PostList posts={initialDisplayPosts} pagination={pagination} />
    </Page>
  );
};

export default Blog;

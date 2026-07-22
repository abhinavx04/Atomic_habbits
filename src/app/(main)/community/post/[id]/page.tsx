"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { fadeIn, staggerContainer } from "@/animations/variants";
import { MessageSquare, ThumbsUp, ArrowLeft, Send } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { useComments } from "@/hooks/use-comments";
import { getPostById, upvotePost, createComment, upvoteComment } from "@/lib/firebase/community";
import type { Post } from "@/types";
import Link from "next/link";
import { formatDistanceToNow } from "@/lib/date";

export default function PostDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { profile, user } = useAuth();
  
  const [post, setPost] = useState<Post | null>(null);
  const [isPostLoading, setIsPostLoading] = useState(true);
  
  const { comments, isLoading: isCommentsLoading } = useComments(id as string);
  
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadPost() {
      if (!id) return;
      const data = await getPostById(id as string);
      if (!data) {
        router.push("/community");
      } else {
        setPost(data);
      }
      setIsPostLoading(false);
    }
    loadPost();
  }, [id, router]);

  const handleCreateComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !newComment.trim() || !post) return;
    
    setIsSubmitting(true);
    try {
      await createComment(
        post.id,
        user.uid,
        profile.displayName || "Explorer",
        newComment.trim()
      );
      setNewComment("");
      // Optimistically update post comment count
      setPost({ ...post, commentCount: post.commentCount + 1 });
    } catch (error) {
      console.error("Failed to post comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPostLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!post) return null;

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="pointer-events-auto flex w-full flex-col gap-6 pb-12"
    >
      <motion.div variants={fadeIn}>
        <Link href="/community" className="inline-flex items-center gap-2 text-sm font-semibold text-text-tertiary hover:text-accent transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Back to Arena
        </Link>
      </motion.div>

      {/* Main Post */}
      <motion.div variants={fadeIn} className="bg-surface border border-border p-6 sm:p-8 rounded-[var(--radius-lg)] shadow-sm flex flex-col sm:flex-row gap-6">
        {/* Upvote Sidebar */}
        <div className="flex sm:flex-col items-center justify-start gap-2">
          <button 
            onClick={async () => {
              await upvotePost(post.id);
              setPost({ ...post, likes: post.likes + 1 });
            }}
            className="p-2 text-text-tertiary hover:text-accent hover:bg-accent/10 rounded-[var(--radius-md)] transition-colors bg-bg/50 border border-border/50"
          >
            <ThumbsUp className="w-6 h-6" />
          </button>
          <span className="text-lg font-black text-text-primary">{post.likes}</span>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-text-tertiary mb-3">
            <span className="flex items-center gap-1.5 bg-bg px-2.5 py-1.5 rounded-full border border-border text-text-primary shadow-sm">
              {post.authorName}
            </span>
            <span>
              {post.createdAt ? formatDistanceToNow(post.createdAt.toDate()) : "Just now"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-4 leading-tight">
            {post.title}
          </h1>
          <p className="text-base text-text-secondary leading-relaxed whitespace-pre-wrap mb-6">
            {post.content}
          </p>
          <div className="flex items-center gap-2 text-sm font-semibold text-text-tertiary mt-auto pt-4 border-t border-border/50">
            <MessageSquare className="w-4 h-4" />
            {post.commentCount} Comments
          </div>
        </div>
      </motion.div>

      {/* Write Comment */}
      <motion.div variants={fadeIn}>
        <form onSubmit={handleCreateComment} className="relative flex items-end gap-2 bg-surface border border-border p-3 sm:p-4 rounded-[var(--radius-lg)] shadow-sm focus-within:border-accent focus-within:ring-1 focus-within:ring-accent transition-all">
          <textarea
            placeholder="Add to the discussion..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={1}
            style={{ minHeight: "44px" }}
            className="flex-1 bg-transparent border-none text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-0 resize-none py-2.5 px-2"
            required
          />
          <button 
            type="submit"
            disabled={isSubmitting || !newComment.trim()}
            className="p-3 bg-accent text-bg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-[var(--radius-md)] flex items-center justify-center shadow-sm"
            aria-label="Post Comment"
          >
            {isSubmitting ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-bg border-t-transparent" /> : <Send className="w-5 h-5" />}
          </button>
        </form>
      </motion.div>

      {/* Comments Thread */}
      <motion.div variants={fadeIn} className="flex flex-col gap-4 mt-2">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider mb-2">Discussion Thread</h3>
        
        {isCommentsLoading ? (
          <div className="flex h-32 items-center justify-center">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
        ) : comments.length === 0 ? (
          <div className="p-8 text-center text-text-tertiary border-2 border-dashed border-border/50 rounded-[var(--radius-lg)]">
            No comments yet. Be the first to share your thoughts!
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="bg-surface border border-border p-5 rounded-[var(--radius-md)] shadow-sm flex gap-4">
              <div className="flex flex-col items-center justify-start gap-1 pt-1">
                <button 
                  onClick={() => upvoteComment(comment.id)}
                  className="p-1 text-text-tertiary hover:text-accent hover:bg-accent/10 rounded-[var(--radius-sm)] transition-colors"
                >
                  <ThumbsUp className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-text-secondary">{comment.likes}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 text-xs font-medium text-text-tertiary mb-2">
                  <span className="text-text-primary font-bold">{comment.authorName}</span>
                  <span>
                    {comment.createdAt ? formatDistanceToNow(comment.createdAt.toDate()) : "Just now"}
                  </span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </div>
          ))
        )}
      </motion.div>

    </motion.div>
  );
}

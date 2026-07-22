"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { fadeIn, staggerContainer } from "@/animations/variants";
import { MessageSquare, ThumbsUp, Plus, X, Trophy } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { usePosts } from "@/hooks/use-posts";
import { useLeaderboard } from "@/hooks/use-leaderboard";
import { createPost, upvotePost } from "@/lib/firebase/community";
import Link from "next/link";
import { formatDistanceToNow } from "@/lib/date";

function LeaderboardSidebar() {
  const { users, isLoading } = useLeaderboard(100);
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-4 sticky top-6">
      <h2 className="text-xl font-bold text-text-primary mb-2 flex items-center gap-2">
        <Trophy className="w-5 h-5 text-accent" />
        Global Leaderboard
      </h2>
      <div className="bg-surface border border-border rounded-[var(--radius-lg)] shadow-sm overflow-hidden flex flex-col max-h-[600px]">
        
        <div className="flex items-center justify-between px-5 py-3 bg-bg border-b border-border/50 text-xs font-bold text-text-tertiary uppercase tracking-wider">
          <span>Rank</span>
          <span className="flex-1 ml-4">Explorer</span>
          <span>XP</span>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-2 flex flex-col gap-1">
          {isLoading ? (
            <div className="flex py-10 items-center justify-center">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-10 text-center text-sm text-text-tertiary">
              No explorers found.
            </div>
          ) : (
            users.map((u, index) => {
              const isMe = u.id === user?.uid;
              return (
                <div 
                  key={u.id}
                  className={`flex items-center px-3 py-2.5 rounded-[var(--radius-md)] transition-colors ${
                    isMe ? "bg-accent/10 border border-accent/20 shadow-sm" : "hover:bg-bg"
                  }`}
                >
                  <span className={`w-6 font-bold text-sm ${index < 3 ? "text-accent" : "text-text-secondary"}`}>
                    #{index + 1}
                  </span>
                  <div className="flex-1 ml-4 min-w-0">
                    <p className={`text-sm font-bold truncate ${isMe ? "text-accent" : "text-text-primary"}`}>
                      {u.displayName}
                    </p>
                    <p className="text-[11px] text-text-tertiary">Level {u.currentLevel}</p>
                  </div>
                  <span className="text-sm font-black text-text-primary">
                    {u.totalXP}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommunityPage() {
  const { profile, user } = useAuth();
  const { posts, isLoading } = usePosts();
  
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !newTitle.trim() || !newContent.trim()) return;
    
    setIsSubmitting(true);
    try {
      await createPost(
        user.uid,
        profile.displayName || "Explorer",
        newTitle.trim(),
        newContent.trim(),
        ["General"] // Default tag for now
      );
      setIsCreatingPost(false);
      setNewTitle("");
      setNewContent("");
    } catch (error) {
      console.error("Failed to create post:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpvote = async (postId: string, e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigation since it's wrapped in a Link
    await upvotePost(postId);
  };

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="pointer-events-auto flex w-full flex-col gap-6 pb-12"
    >
      {/* Header & Actions */}
      <motion.div variants={fadeIn} className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">The Arena</h1>
          <p className="text-text-secondary text-sm">
            Discuss strategies, share motivation, and level up together.
          </p>
        </div>
        {!isCreatingPost && (
          <button 
            onClick={() => setIsCreatingPost(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-accent text-bg hover:bg-accent/90 transition-colors rounded-[var(--radius-md)] text-sm font-bold shadow-md shadow-accent/20"
          >
            <Plus className="w-4 h-4" />
            New Post
          </button>
        )}
      </motion.div>

      {/* Create Post Form */}
      <AnimatePresence>
        {isCreatingPost && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleCreatePost} className="bg-surface border border-border p-6 rounded-[var(--radius-lg)] shadow-md flex flex-col gap-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-text-primary">Create a Post</h2>
                <button type="button" onClick={() => setIsCreatingPost(false)} className="p-2 text-text-tertiary hover:text-primary hover:bg-surface-hover rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Title (e.g. How to stay motivated on weekends?)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                maxLength={100}
                className="w-full bg-bg border border-border/50 rounded-[var(--radius-md)] px-4 py-3 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
                required
              />
              <textarea
                placeholder="Share your thoughts, ask for advice, or post a milestone..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={4}
                className="w-full bg-bg border border-border/50 rounded-[var(--radius-md)] px-4 py-3 text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all resize-none"
                required
              />
              <div className="flex justify-end mt-2">
                <button 
                  type="submit"
                  disabled={isSubmitting || !newTitle.trim() || !newContent.trim()}
                  className="px-6 py-2.5 bg-accent text-bg hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors rounded-[var(--radius-md)] text-sm font-bold"
                >
                  {isSubmitting ? "Posting..." : "Post to Arena"}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        {/* Feed - Takes up 2 columns on extra large screens */}
        <motion.div variants={fadeIn} className="xl:col-span-2 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-text-primary mb-2 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-accent" />
            Discussion Feed
          </h2>
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-surface border border-border p-12 rounded-[var(--radius-lg)] shadow-sm flex flex-col items-center justify-center text-center">
              <MessageSquare className="w-12 h-12 text-text-tertiary mb-4 opacity-30" />
              <h3 className="text-lg font-bold text-text-primary mb-2">The Arena is empty.</h3>
              <p className="text-text-secondary text-sm">Be the first to spark a conversation!</p>
            </div>
          ) : (
            posts.map((post) => (
              <Link key={post.id} href={`/community/post/${post.id}`}>
                <div className="bg-surface border border-border p-5 rounded-[var(--radius-md)] shadow-sm hover:border-border-hover hover:shadow-md transition-all group flex gap-4 cursor-pointer">
                  {/* Upvote Column */}
                  <div className="flex flex-col items-center justify-start gap-1 pt-1">
                    <button 
                      onClick={(e) => handleUpvote(post.id, e)}
                      className="p-1.5 text-text-tertiary hover:text-accent hover:bg-accent/10 rounded-[var(--radius-sm)] transition-colors"
                    >
                      <ThumbsUp className="w-5 h-5" />
                    </button>
                    <span className="text-xs font-bold text-text-secondary">{post.likes}</span>
                  </div>

                  {/* Content Column */}
                  <div className="flex-1 flex flex-col min-w-0">
                    <h3 className="text-base font-bold text-text-primary mb-1 group-hover:text-accent transition-colors truncate">
                      {post.title}
                    </h3>
                    <p className="text-sm text-text-secondary line-clamp-2 mb-3">
                      {post.content}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-medium text-text-tertiary mt-auto">
                      <span className="flex items-center gap-1.5 bg-bg px-2 py-1 rounded-full border border-border/50 text-text-primary">
                        {post.authorName}
                      </span>
                      <span>
                        {post.createdAt ? formatDistanceToNow(post.createdAt.toDate()) : "Just now"}
                      </span>
                      <span className="flex items-center gap-1.5 ml-auto">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {post.commentCount} comments
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </motion.div>

        {/* Global Leaderboard - Takes up 1 column */}
        <LeaderboardSidebar />
      </div>
    </motion.div>
  );
}

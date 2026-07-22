import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  Timestamp,
  increment,
  where
} from "firebase/firestore";
import { db } from "./config";
import type { Post, Comment } from "@/types";

const POSTS_COLLECTION = "posts";
const COMMENTS_COLLECTION = "comments";

export async function createPost(
  authorId: string,
  authorName: string,
  title: string,
  content: string,
  tags: string[] = []
): Promise<string> {
  const docRef = await addDoc(collection(db, POSTS_COLLECTION), {
    title,
    content,
    authorId,
    authorName,
    createdAt: Timestamp.now(),
    likes: 0,
    commentCount: 0,
    tags,
  });
  return docRef.id;
}

export async function getPosts(maxPosts: number = 50): Promise<Post[]> {
  const q = query(
    collection(db, POSTS_COLLECTION),
    orderBy("createdAt", "desc"),
    limit(maxPosts)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Post[];
}

export async function getPostById(postId: string): Promise<Post | null> {
  const docRef = doc(db, POSTS_COLLECTION, postId);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Post;
}

export async function upvotePost(postId: string): Promise<void> {
  const docRef = doc(db, POSTS_COLLECTION, postId);
  await updateDoc(docRef, {
    likes: increment(1)
  });
}

export async function createComment(
  postId: string,
  authorId: string,
  authorName: string,
  content: string
): Promise<string> {
  // Add the comment
  const docRef = await addDoc(collection(db, COMMENTS_COLLECTION), {
    postId,
    content,
    authorId,
    authorName,
    createdAt: Timestamp.now(),
    likes: 0,
  });

  // Increment the post's comment count
  const postRef = doc(db, POSTS_COLLECTION, postId);
  await updateDoc(postRef, {
    commentCount: increment(1)
  });

  return docRef.id;
}

export async function getComments(postId: string): Promise<Comment[]> {
  const q = query(
    collection(db, COMMENTS_COLLECTION),
    where("postId", "==", postId),
    orderBy("createdAt", "asc")
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Comment[];
}

export async function upvoteComment(commentId: string): Promise<void> {
  const docRef = doc(db, COMMENTS_COLLECTION, commentId);
  await updateDoc(docRef, {
    likes: increment(1)
  });
}

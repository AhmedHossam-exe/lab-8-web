import React, { useState, useEffect } from 'react';
import PostList from './components/PostList';
import NewPostForm from './components/NewPostForm';
import SinglePostView from './components/SinglePostView';
import NewCommentForm from './components/NewCommentForm';
import { getAllPosts, getPostDetails, createNewPost, createNewComment } from './api/api';

const App = () => {
  const [view, setView] = useState('LIST_VIEW'); // 'LIST_VIEW' or 'DETAIL_VIEW'
  const [posts, setPosts] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentsByPostId, setCommentsByPostId] = useState({});
  const [error, setError] = useState('');

  // Load initial posts
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await getAllPosts();
        setPosts(data);
      } catch (err) {
        console.error("Failed to load posts", err);
        setError(`Failed to load posts: ${err.message}`);
      }
    };
    loadPosts();
  }, []);

  // Handler to select a post and switch to detail view
  const handleSelectPost = async (postId) => {
    const localPost = posts.find(
      (post) => String(post.id) === String(postId) && String(post.id).startsWith('local-'),
    );

    if (localPost) {
      setSelectedPostId(postId);
      setSelectedPost(localPost);
      setComments(commentsByPostId[postId] || []);
      setView('DETAIL_VIEW');
      return;
    }

    try {
      setSelectedPostId(postId);
      const { post, comments } = await getPostDetails(postId);
      setSelectedPost(post);
      setComments([...comments, ...(commentsByPostId[postId] || [])]);
      setView('DETAIL_VIEW');
    } catch (err) {
      console.error("Failed to load post details", err);
      setError(`Failed to load post details: ${err.message}`);
    }
  };

  // Handler to go back to the list view
  const handleBackToList = () => {
    setView('LIST_VIEW');
    setSelectedPostId(null);
    setSelectedPost(null);
    setComments([]);
  };

  // Handler to create a new post
  const handleCreatePost = async (newPostData) => {
    setError('');
    try {
      const createdPost = await createNewPost(newPostData);
      const post = {
        ...newPostData,
        ...(createdPost || {}),
        id: createdPost?.id ?? `local-${Date.now()}`,
      };
      setPosts((currentPosts) => [post, ...currentPosts]);
      return true;
    } catch (err) {
      console.error("Failed to create post", err);
      setError(`Failed to create post: ${err.message}`);
      return false;
    }
  };

  // Handler to create a new comment
  const handleCreateComment = async (newCommentData) => {
    if (!selectedPostId) return;
    setError('');
    try {
      const isLocalPost = String(selectedPostId).startsWith('local-');
      const createdComment = isLocalPost
        ? null
        : await createNewComment(selectedPostId, newCommentData);
      const comment = { ...newCommentData, ...(createdComment || {}) };
      setComments((currentComments) => [...currentComments, comment]);
      setCommentsByPostId((currentComments) => ({
        ...currentComments,
        [selectedPostId]: [...(currentComments[selectedPostId] || []), comment],
      }));
      return true;
    } catch (err) {
      console.error("Failed to create comment", err);
      setError(`Failed to create comment: ${err.message}`);
      return false;
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Mini-Twitter</h1>
      {error && <p role="alert">{error}</p>}
      {view === 'LIST_VIEW' ? (
        <>
          <NewPostForm onCreatePost={handleCreatePost} />
          <PostList posts={posts} onSelectPost={handleSelectPost} />
        </>
      ) : (
        <>
          <button onClick={handleBackToList} style={{ marginBottom: '20px' }}>
            &larr; Back to Posts
          </button>
          <SinglePostView post={selectedPost} comments={comments} />
          <NewCommentForm onCreateComment={handleCreateComment} />
        </>
      )}
    </div>
  );
};

export default App;
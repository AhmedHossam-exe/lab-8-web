const MOCK_SERVER_URL = "https://2ed0ede1-ed65-4a97-870c-896daa36b457.mock.pstmn.io";

const fetchJson = async (url, options) => {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const responseBody = await response.text();
    return responseBody ? JSON.parse(responseBody) : null;
  } catch (error) {
    throw new Error(`Unable to complete request: ${error.message}`);
  }
};

export const getAllPosts = async () => {
  return fetchJson(`${MOCK_SERVER_URL}/posts`);
};

export const getPostDetails = async (postId) => {
  const [post, comments] = await Promise.all([
    fetchJson(`${MOCK_SERVER_URL}/posts/${postId}`),
    fetchJson(`${MOCK_SERVER_URL}/posts/${postId}/comments`),
  ]);

  return { post, comments };
};

export const createNewPost = async (newPostData) => {
  return fetchJson(`${MOCK_SERVER_URL}/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newPostData),
  });
};

export const createNewComment = async (postId, newCommentData) => {
  return fetchJson(`${MOCK_SERVER_URL}/posts/${postId}/comments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(newCommentData),
  });
};

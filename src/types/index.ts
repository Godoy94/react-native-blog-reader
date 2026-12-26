export interface Reactions {
  likes: number
  dislikes: number
}

export interface Post {
  id: number
  title: string
  body: string
  tags: string[]
  reactions: Reactions
  views: number
  userId: number
}

export interface SavedPost {
  id: number
  title: string
  tags: string[]
  views: number
  likes: number
}

export interface PostsResponse {
  posts: Partial<Post>[]
  total: number
}

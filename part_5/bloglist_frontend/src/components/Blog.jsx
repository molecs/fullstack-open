import { useState } from 'react'

const Blog = ({ blog, handleLike, handleDelete, user }) => {
  const [infoVisible, setInfoVisible] = useState(false)

  if(!infoVisible) {
    return (
      <div className="blog">
        {blog.title} {blog.author}
        <button onClick={() => setInfoVisible(true)}> view</button>
      </div>
    )
  }
  return (
    <div className="blog">
      <div>
        {blog.title} {blog.author}
        <button onClick={() => setInfoVisible(false)}> hide</button>
      </div>
      <div>{blog.url}</div>
      <div>likes {blog.likes} <button onClick={() => handleLike(blog)}>like</button></div>
      <div>{blog.user.name}</div>
      {user.username === blog.user.username && (
        <button onClick={() => handleDelete(blog)}>delete</button>
      )}
    </div>
  )
}

export default Blog
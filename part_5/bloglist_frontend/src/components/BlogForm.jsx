import { useState } from 'react'
import { TextField, Button } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = event => {
    event.preventDefault()
    createBlog({ title, author, url })
    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <div>
      <h2>create new</h2>
      <form onSubmit={addBlog}>
        <div style={{ marginTop: 15 }}>
          <TextField
            label="title"
            value={title}
            style={{ width: 300 }}
            onChange={({ target }) => setTitle(target.value)}
          />
        </div>
        <div style={{ marginTop: 15 }}>
          <TextField
            label="author"
            value={author}
            style={{ width: 300 }}
            onChange={({ target }) => setAuthor(target.value)}
          />
        </div>
        <div style={{ marginTop: 15 }}>
          <TextField
            label="url"
            value={url}
            style={{ width: 300 }}
            onChange={({ target }) => setUrl(target.value)}
          />
        </div>
        <div>
          <Button type="submit" variant="contained" style={{ marginTop: 10 }}>
              create
          </Button>
        </div>
      </form>
    </div>
  )
}

export default BlogForm
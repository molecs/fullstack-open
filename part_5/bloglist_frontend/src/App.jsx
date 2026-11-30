import { useState, useEffect } from 'react'
import {
  Routes, Route, Link, useNavigate, useMatch
} from 'react-router-dom'
import loginService from './services/login'
import Blog from './components/Blog'
import blogService from './services/blogs'
import Notification from './components/Notification'
import LoginForm from './components/LoginForm'
import BlogForm from './components/BlogForm'
import { Container, AppBar, Toolbar, Typography, Button } from '@mui/material'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)

  const navigate = useNavigate()

  useEffect(() => {
    blogService.getAll().then(blogs =>
      setBlogs( blogs )
    )
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogUser')
    if( loggedUserJSON ) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const notice = (text, type = 'success') => {
    setNotification({ text, type })
    setTimeout(() => {
      setNotification(null)
    }, 3000)
  }

  const handleLogin = async ({ username, password }) => {
    try {
      const user = await loginService.login({ username, password })

      window.localStorage.setItem(
        'loggedBlogUser', JSON.stringify(user)
      )
      blogService.setToken(user.token)
      setUser(user)
      notice(`Welcome ${user.name}`)
      navigate('/')
    } catch {
      notice('wrong credentials', 'error')
    }
  }

  const handleLogout = event => {
    event.preventDefault()
    window.localStorage.removeItem('loggedBlogUser')
    setUser(null)
    notice('logged out')
    navigate('/')
  }

  const handleLike = async (blogObject) => {
    try {
      const blog = {
        ...blogObject,
        likes: blogObject.likes + 1,
        user: blogObject.user.id,
      }
      const updatedBlog = await blogService.updateBlog(blogObject.id, blog)
      setBlogs(blogs.map(b => b.id === updatedBlog.id ? { ...updatedBlog, user: blogObject.user } : b))
    } catch {
      notice('failed to add a like', 'error')
    }
  }

  const handleDelete = async (blogObject) => {
    if (window.confirm(`Delete blog ${blogObject.title} by ${blogObject.author}`)) {
      try {
        await blogService.deleteBlog(blogObject.id)
        setBlogs(blogs.filter(blog => blog.id !== blogObject.id))
        notice('deleted blog')
        navigate('/')
      } catch {
        notice('failed to delete blog', 'error')
      }
    }
  }

  const addBlog = async (blogObject) => {
    try {
      const blog = await blogService.createBlog(blogObject)

      setBlogs(blogs.concat({ ...blog, user }))
      notice(`a new blog ${blog.title} by ${blog.author} added`)
      navigate('/')
    } catch {
      notice('Adding blog failed', 'error')
    }
  }

  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  const match = useMatch('/blogs/:id')
  const blog = match
    ? blogs.find(blog => blog.id === match.params.id)
    : null

  return (
    <Container>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h5" style={{ flexGrow: 1 }}>
            Blog App
          </Typography>
          <Button color="inherit" component={Link} to="/">
            blogs
          </Button>
          {user && (
            <Button color="inherit" component={Link} to="/create">
              new blog
            </Button>
          )}
          {user ? (
            <Button color="inherit" onClick={handleLogout}>
              logout
            </Button>
          ) : (
            <Button color="inherit" component={Link} to="/login">
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>
      <Notification notification={notification}/>
      <Routes>
        <Route path='/' element={
          <div>
            <h2>blogs</h2>
            <ul>
              {sortedBlogs.map(blog =>
                <li key={blog.id}>
                  <Link to={`/blogs/${blog.id}`}>
                    {blog.title} by {blog.author}
                  </Link>
                </li>
              )}
            </ul>
          </div>
        }/>
        <Route path='/blogs/:id' element={
          <Blog
            blog={blog}
            handleLike={handleLike}
            handleDelete={handleDelete}
            user={user}
          />
        }/>
        <Route path='/create' element={
          <div>
            <BlogForm createBlog={addBlog}/>
          </div>
        }/>
        <Route path='login' element={
          <div>
            <h2>Log in to application</h2>
            <LoginForm handleLogin={handleLogin}/>
          </div>
        }/>
      </Routes>
    </Container>
  )
}

export default App
import { render, screen } from '@testing-library/react'
import Blog from './Blog'
import { describe, expect } from 'vitest'
import userEvent from '@testing-library/user-event'

describe('Blog tests', () => {
  const blog = {
    title: 'Blog testaukseen',
    author: 'Teemu Testaaja',
    url: 'https://testi.fi',
    likes: 999,
    user: {
      username: 'Testaaja',
      name: 'Testaaja Teemu'
    }
  }

  const validUser = {
    username: 'Testaaja',
    name: 'Testaaja Teemu'
  }

  const otherUser = {
    username: 'kaveri',
    name: 'kaveri'
  }

  const mockLikeHandler = vi.fn()

  test('render details but no buttons for user who is not logged in', () => {
    render(<Blog blog={blog} handleLike={mockLikeHandler} user={null}/>)

    const elementTitle = screen.getByText(blog.title, { exact: false })
    expect(elementTitle).toBeDefined()

    const elementAuthor = screen.getByText(blog.author, { exact: false })
    expect(elementAuthor).toBeDefined()

    const elementUrl = screen.getByText(blog.url)
    expect(elementUrl).toBeDefined()

    const elementLikes = screen.getByText(`likes ${blog.likes}`, { exact: false })
    expect(elementLikes).toBeDefined()

    expect(screen.queryByText('like')).toBeNull()
    expect(screen.queryByText('remove')).toBeNull()
  })

  test('render only like button for logged in user but not creator of blog', () => {
    render(<Blog blog={blog} handleLike={mockLikeHandler} user={otherUser}/>)

    expect(screen.queryByText('like')).toBeDefined()
    expect(screen.queryByText('remove')).toBeNull()
  })

  test('render only both buttons for logged in user who is creator of blog', () => {
    render(<Blog blog={blog} handleLike={mockLikeHandler} user={validUser}/>)

    expect(screen.queryByText('like')).toBeDefined()
    expect(screen.queryByText('remove')).toBeDefined()
  })

  test('double clicking like button works', async () => {
    render(<Blog blog={blog} handleLike={mockLikeHandler} user={validUser}/>)
    const clicker = userEvent.setup()
    const buttonLike = screen.getByText('like')
    await clicker.dblClick(buttonLike)

    expect(mockLikeHandler.mock.calls).toHaveLength(2)
  })
})


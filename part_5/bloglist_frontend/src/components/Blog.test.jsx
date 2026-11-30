import { render, screen } from '@testing-library/react'
import Blog from './Blog'
import { beforeEach, describe, expect } from 'vitest'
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

  const user = {
    username: 'Testaaja',
    name: 'Testaaja Teemu'
  }

  const mockLikeHandler = vi.fn()

  beforeEach(() => {
    render(<Blog blog={blog} handleLike={mockLikeHandler} user={user}/>)
  })

  test('render title + author only by default', () => {

    const elementTitle = screen.getByText(blog.title, { exact: false })
    expect(elementTitle).toBeDefined()

    const elementAuthor = screen.getByText(blog.author, { exact: false })
    expect(elementAuthor).toBeDefined()

    const elementUrl = screen.queryByText(blog.url)
    expect(elementUrl).toBeNull()

    const elementLikes = screen.queryByText('likes ')
    expect(elementLikes).toBeNull()
  })

  test('after clicking view render url, likes and user', async () => {
    const clicker = userEvent.setup()
    const button = screen.getByText('view')
    await clicker.click(button)

    const elementUrl = screen.getByText(blog.url)
    expect(elementUrl).toBeDefined()

    const elementLikes = screen.getByText(`likes ${blog.likes}`)
    expect(elementLikes).toBeDefined()

    const elementUser = screen.getByText(blog.user.name)
    expect(elementUser).toBeDefined()

  })

  test('double clicking like button works', async () => {
    const clicker = userEvent.setup()
    const buttonView = screen.getByText('view')
    await clicker.click(buttonView)
    const buttonLike = screen.getByText('like')
    await clicker.dblClick(buttonLike)

    expect(mockLikeHandler.mock.calls).toHaveLength(2)
  })
})


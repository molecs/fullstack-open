import { render, screen } from '@testing-library/react'
import BlogForm from './BlogForm'
import userEvent from '@testing-library/user-event'
import { describe, expect } from 'vitest'

describe('BlogForm tests', () => {
  test('calls eventhandler with correct info when blog created', async () => {
    const mockCreateBlog = vi.fn()
    const user = userEvent.setup()

    render(<BlogForm createBlog={mockCreateBlog}/>)

    const inputTitle = screen.getByLabelText('title:')
    const inputAuthor = screen.getByLabelText('author:')
    const inputUrl = screen.getByLabelText('url:')
    const createButton = screen.getByText('create')

    await user.type(inputTitle, 'Blogi Testi')
    await user.type(inputAuthor, 'Teemu Testiukko')
    await user.type(inputUrl, 'https://testi.blog.com')
    await user.click(createButton)

    expect(mockCreateBlog.mock.calls).toHaveLength(1)
    expect(mockCreateBlog.mock.calls[0][0]).toEqual({
      title: 'Blogi Testi',
      author: 'Teemu Testiukko',
      url: 'https://testi.blog.com'
    })
  })
})
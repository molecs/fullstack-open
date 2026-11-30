const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('/api/testing/reset')
    await request.post('/api/users', {
      data: {
        name: 'Niila Mäkinen',
        username: 'niila',
        password: 'sala'
      }
    })

    await page.goto('/')
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'niila', 'sala')
      await expect(page.getByText('Welcome Niila Mäkinen')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, '1niila', '1sala')
      await expect(page.getByText('wrong credentials')).toBeVisible()
    })
  })
  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'niila', 'sala')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'Testi Blogi', 'Teemu Testeri', 'https://testi.com')
      await expect(page.getByRole('link', { name: 'Testi Blogi by Teemu Testeri' })).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(page, 'Testi Blogi', 'Teemu Testeri', 'https://testi.com')
      await page.getByRole('link', { name: 'Testi Blogi by Teemu Testeri' }).click()
      await page.getByRole('button', { name: 'like' } ).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('a blog can be deleted by the creator', async ({ page }) => {
      await createBlog(page, 'Testi Blogi', 'Teemu Testeri', 'https://testi.com')
      await page.getByRole('link', { name: 'Testi Blogi by Teemu Testeri' }).click()
      page.on('dialog', dialog => dialog.accept())
      await page.getByRole('button', { name: 'delete' } ).click()
      await expect(page.getByRole('link', { name: 'Testi Blogi by Teemu Testeri' })).not.toBeVisible()
    })

    test('only user who added blog can see delete button', async ({ page , request }) => {
      await request.post('/api/users', {
        data: {
          name: 'Teemu Testaaja',
          username: 'teemu',
          password: 'sana'
        }
      })
      await createBlog(page, 'Testi Blogi', 'Teemu Testeri', 'https://testi.com')
      await page.getByRole('button', { name: 'logout' }).click()
      await loginWith(page, 'teemu', 'sana')
      await page.getByRole('link', { name: 'Testi Blogi by Teemu Testeri' }).click()
      await expect(page.getByRole('button', { name: 'delete' } )).not.toBeVisible()
    })

  })
})
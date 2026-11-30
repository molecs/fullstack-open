const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')
const blog = require('../../../part_4/bloglist_backend/models/blog')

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

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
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
      await expect(page.locator('.blog').getByText('Testi Blogi')).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await createBlog(page, 'Testi Blogi', 'Teemu Testeri', 'https://testi.com')
      await page.getByRole('button', { name: 'view' } ).click()
      await page.getByRole('button', { name: 'like' } ).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('a blog can be deleted by the creator', async ({ page }) => {
      await createBlog(page, 'Testi Blogi', 'Teemu Testeri', 'https://testi.com')
      await page.getByRole('button', { name: 'view' } ).click()
      page.on('dialog', dialog => dialog.accept())
      await page.getByRole('button', { name: 'delete' } ).click()
      await expect(page.locator('.blog').getByText('Testi Blogi')).not.toBeVisible()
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
      await page.getByRole('button', { name: 'view' } ).click()
      await expect(page.getByRole('button', { name: 'delete' } )).not.toBeVisible()
    })

    test('blogs are arranged in order according to likes', async ({ page }) => {
      await createBlog(page, '1-Blogi', 'Teemu Testeri', 'https://testi.com')
      await createBlog(page, '2-Blogi', 'Teemu Testeri', 'https://testi.com')
      await createBlog(page, '3-Blogi', 'Teemu Testeri', 'https://testi.com')
      
      const blog1 = page.locator('.blog').filter({ hasText: '1-Blogi' })
      await blog1.getByRole('button', { name: 'view' }).click()
      await blog1.getByRole('button', { name: 'like' }).click()
      await expect(blog1.getByText('likes 1')).toBeVisible()
      await blog1.getByRole('button', { name: 'like' }).click()
      await expect(blog1.getByText('likes 2')).toBeVisible()

      const blog2 = page.locator('.blog').filter({ hasText: '2-Blogi' })
      await blog2.getByRole('button', { name: 'view' }).click()
      await blog2.getByRole('button', { name: 'like' }).click()
      await expect(blog2.getByText('likes 1')).toBeVisible()
      await blog2.getByRole('button', { name: 'like' }).click()
      await expect(blog2.getByText('likes 2')).toBeVisible()
      await blog2.getByRole('button', { name: 'like' }).click()
      await expect(blog2.getByText('likes 3')).toBeVisible()

      const blog3 = page.locator('.blog').filter({ hasText: '3-Blogi' })
      await blog3.getByRole('button', { name: 'view' }).click()
      await blog3.getByRole('button', { name: 'like' }).click()
      await expect(blog3.getByText('likes 1')).toBeVisible()

      const blogs = page.locator('.blog')
      await expect(blogs.nth(0)).toContainText('2-Blogi')
      await expect(blogs.nth(1)).toContainText('1-Blogi')
      await expect(blogs.nth(2)).toContainText('3-Blogi')
    })
  })
})
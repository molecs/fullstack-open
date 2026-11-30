const loginWith = async (page, username, password)  => {
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', { name: 'create new blog' }).click()
  await page.getByText('title:').fill(title)
  await page.getByText('author:').fill(author)
  await page.getByText('url:').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
  await page.getByText(`a new blog ${title} by ${author} added`).waitFor()
}

export { loginWith, createBlog }
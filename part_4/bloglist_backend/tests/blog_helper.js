const supertest = require('supertest')
const Blog = require('../models/blog')
const User = require('../models/user')
const bcrypt = require('bcrypt')
const app = require('../app')
const api = supertest(app)

const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
  },
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
    likes: 5,
  },
  {
    title: 'Canonical string reduction',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
    likes: 12,
  },
]

const blogsInDb = async () => {
  const blogs = await Blog.find({})
  return blogs.map(blog => blog.toJSON())
}

const usersInDb = async () => {
  const users = await User.find({})
  return users.map(user => user.toJSON())
}

const loginTestUser = async () => {
  const testUser = {
    username: 'Testi Login',
    name: 'Testi Ukkeli',
    password: 'salaisuus'
  }
  const saltRounds = 10
  const passwordHash = await bcrypt.hash(testUser.password, saltRounds)

  const user = new User ({
    ...testUser,
    passwordHash
  })
  await user.save()

  const response = await api
    .post('/api/login')
    .send({ username: testUser.username, password: testUser.password })

  return {
    user,
    token: response.body.token
  }
}


module.exports = {
  initialBlogs, blogsInDb, usersInDb, loginTestUser
}
const assert = require('node:assert')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const helper = require('./blog_helper')
const bcrypt = require('bcrypt')

const api = supertest(app)

describe('Initially one user in db', () => {
  beforeEach(async () => {
    await User.deleteMany({})

    const passwordHash = await bcrypt.hash('salasana', 10)
    const user = new User({ username: 'root', passwordHash })

    await user.save()
  })

  test('user with valid username added', async () => {
    const initialUsers = await helper.usersInDb()

    const newUser = {
      username: 'Niila',
      name: 'Niila Mäkinen',
      password: 'äläKerroMuille'
    }

    await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, initialUsers.length + 1)
  })

  test('adding user with already in use username fails with 400', async () => {
    const initialUsers = await helper.usersInDb()

    const newUser = {
      username: 'root',
      name: 'Niila Mäkinen',
      password: 'äläKerroMuille'
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()

    assert(result.body.error.includes('expected `username` to be unique'))
    assert.strictEqual(usersAtEnd.length, initialUsers.length)
  })

  test('adding user with too short username fails with 400', async () => {
    const initialUsers = await helper.usersInDb()

    const newUser = {
      username: 'NM',
      name: 'Niila Mäkinen',
      password: 'äläKerroMuille'
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()

    assert(result.body.error.includes('is shorter than the minimum allowed length (3)'))
    assert.strictEqual(usersAtEnd.length, initialUsers.length)
  })

  test('adding user with too short password or no password fails with 400', async () => {
    const initialUsers = await helper.usersInDb()

    const newUser = {
      username: 'Niila',
      name: 'Niila Mäkinen',
      password: '12'
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()

    assert(result.body.error.includes('password too short, must be 3 or more characters'))
    assert.strictEqual(usersAtEnd.length, initialUsers.length)
  })
})

after(async () => {
  await mongoose.connection.close()
})
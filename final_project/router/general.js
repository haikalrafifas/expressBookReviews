const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(404).json({ message: "Error registering user" });
  }
  if (isValid(username)) {
    return res.status(409).json({ message: "User already exists" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "Customer successfully registered" });
});

// Get the book list available in the shop (Axios, async/await)
public_users.get('/', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/books`);
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books", error: err.message });
  }
});

// Internal endpoint returning the raw books catalogue for Axios calls
public_users.get('/books', (req, res) => {
  return res.status(200).json(books);
});

// Get book details based on ISBN (Axios, async/await)
public_users.get('/isbn/:isbn', async (req, res) => {
  const isbn = req.params.isbn;
  try {
    const response = await axios.get(`${BASE_URL}/books`);
    const book = response.data[isbn];
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.status(200).json({ [isbn]: book });
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving book", error: err.message });
  }
});

// Get book details based on author (Axios, async/await)
public_users.get('/author/:author', async (req, res) => {
  const author = req.params.author;
  try {
    const response = await axios.get(`${BASE_URL}/books`);
    const matching = Object.entries(response.data)
      .filter(([, book]) => book.author.toLowerCase() === author.toLowerCase())
      .reduce((acc, [isbn, book]) => {
        acc[isbn] = book;
        return acc;
      }, {});
    if (Object.keys(matching).length === 0) {
      return res.status(404).json({ message: "No books found for this author" });
    }
    return res.status(200).json(matching);
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books by author", error: err.message });
  }
});

// Get all books based on title (Axios, async/await)
public_users.get('/title/:title', async (req, res) => {
  const title = req.params.title;
  try {
    const response = await axios.get(`${BASE_URL}/books`);
    const matching = Object.entries(response.data)
      .filter(([, book]) => book.title.toLowerCase() === title.toLowerCase())
      .reduce((acc, [isbn, book]) => {
        acc[isbn] = book;
        return acc;
      }, {});
    if (Object.keys(matching).length === 0) {
      return res.status(404).json({ message: "No books found for this title" });
    }
    return res.status(200).json(matching);
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books by title", error: err.message });
  }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (!books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.status(200).json(books[isbn].reviews);
});

module.exports.general = public_users;

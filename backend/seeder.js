/**
 * Database Seeder
 * Run: node seeder.js
 * Only inserts data when the database is empty (safe to run multiple times)
 */

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

const User = require("./models/User");
const Quiz = require("./models/Quiz");
const Result = require("./models/Result");

// ─── Seed Data ────────────────────────────────────────────────────────────────

const usersData = [
  {
    name: "Admin User",
    email: "admin@quizapp.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "Alice Nguyen",
    email: "alice@example.com",
    password: "student123",
    role: "student",
  },
  {
    name: "Bob Tran",
    email: "bob@example.com",
    password: "student123",
    role: "student",
  },
  {
    name: "Carol Le",
    email: "carol@example.com",
    password: "student123",
    role: "student",
  },
];

const buildQuizzes = (adminId) => [
  {
    title: "JavaScript Fundamentals",
    description:
      "Test your knowledge of JavaScript basics including variables, functions, and data types.",
    timeLimit: 15,
    category: "Programming",
    difficulty: "easy",
    isPublished: true,
    questionsPerAttempt: 5,
    createdBy: adminId,
    questions: [
      {
        questionText:
          "Which keyword is used to declare a block-scoped variable in JavaScript?",
        options: ["var", "let", "define", "local"],
        correctAnswer: 1,
        explanation:
          "`let` declares a block-scoped variable, unlike `var` which is function-scoped.",
      },
      {
        questionText: "What is the output of `typeof null`?",
        options: ["null", "undefined", "object", "string"],
        correctAnswer: 2,
        explanation:
          'This is a well-known JavaScript quirk — `typeof null` returns "object".',
      },
      {
        questionText:
          "Which method converts a JSON string into a JavaScript object?",
        options: [
          "JSON.stringify()",
          "JSON.parse()",
          "JSON.decode()",
          "JSON.toObject()",
        ],
        correctAnswer: 1,
        explanation:
          "`JSON.parse()` parses a JSON string and returns a JavaScript object.",
      },
      {
        questionText: "What does `===` check in JavaScript?",
        options: [
          "Value only",
          "Type only",
          "Value and type (strict equality)",
          "Reference equality",
        ],
        correctAnswer: 2,
        explanation:
          "`===` is the strict equality operator — it checks both value and type.",
      },
      {
        questionText:
          "Which of the following is NOT a primitive type in JavaScript?",
        options: ["string", "boolean", "array", "undefined"],
        correctAnswer: 2,
        explanation: "Arrays are objects (reference types), not primitives.",
      },
      {
        questionText: "Which method adds an element to the end of an array?",
        options: ["push()", "pop()", "shift()", "unshift()"],
        correctAnswer: 0,
        explanation:
          "`push()` appends one or more elements to the end of an array and returns the new length.",
      },
      {
        questionText: "What is the result of `2 + '3'` in JavaScript?",
        options: ["5", "'23'", "23", "NaN"],
        correctAnswer: 2,
        explanation:
          "The number 2 is coerced to a string and concatenated with '3', producing the string '23' which is displayed as 23.",
      },
      {
        questionText: "Which built-in method returns the length of a string?",
        options: ["size()", "length", "count()", "len()"],
        correctAnswer: 1,
        explanation:
          "`string.length` is a property (not a method) that returns the number of characters.",
      },
      {
        questionText: "What does the `map()` array method return?",
        options: [
          "The original array mutated",
          "A new array with transformed elements",
          "A single accumulated value",
          "A boolean",
        ],
        correctAnswer: 1,
        explanation:
          "`map()` creates a new array populated with the results of calling the callback on every element.",
      },
      {
        questionText: "Which statement correctly creates a JavaScript object?",
        options: [
          "let obj = [];",
          "let obj = ();",
          "let obj = {};",
          "let obj = <>;",
        ],
        correctAnswer: 2,
        explanation: "Object literals are created with curly braces `{}`.",
      },
      {
        questionText:
          "What keyword is used to define a constant in JavaScript?",
        options: ["let", "var", "const", "static"],
        correctAnswer: 2,
        explanation:
          "`const` declares a block-scoped, read-only named constant.",
      },
      {
        questionText: "Which of the following is a falsy value in JavaScript?",
        options: ["'false'", "[]", "0", "{}"],
        correctAnswer: 2,
        explanation:
          "`0` is falsy. Note that empty strings, `null`, `undefined`, `NaN`, and `false` are also falsy — but `[]` and `{}` are truthy.",
      },
      {
        questionText: "What does the `filter()` method do?",
        options: [
          "Transforms each element in an array",
          "Returns elements that pass a test function",
          "Reduces an array to a single value",
          "Sorts the array",
        ],
        correctAnswer: 1,
        explanation:
          "`filter()` creates a new array with all elements that pass the provided test function.",
      },
      {
        questionText: "How do you declare an arrow function in JavaScript?",
        options: [
          "function => () {}",
          "const fn = () => {}",
          "const fn = function => {}",
          "arrow fn() {}",
        ],
        correctAnswer: 1,
        explanation:
          "Arrow functions use the syntax `const fn = () => {}` (or with parameters: `(a, b) => a + b`).",
      },
      {
        questionText: "What does `Array.isArray([])` return?",
        options: ["false", "undefined", "true", "null"],
        correctAnswer: 2,
        explanation:
          "`Array.isArray()` returns `true` if the passed value is an Array.",
      },
    ],
  },
  {
    title: "HTML & CSS Basics",
    description:
      "Covers fundamental HTML tags, CSS selectors, and the box model.",
    timeLimit: 10,
    category: "Web Development",
    difficulty: "easy",
    isPublished: true,
    questionsPerAttempt: 5,
    createdBy: adminId,
    questions: [
      {
        questionText:
          "Which HTML tag is used to define an internal style sheet?",
        options: ["<css>", "<script>", "<style>", "<link>"],
        correctAnswer: 2,
        explanation:
          "The `<style>` tag is used to define internal CSS within an HTML document.",
      },
      {
        questionText: "Which CSS property controls the text size?",
        options: ["font-style", "text-size", "font-size", "text-transform"],
        correctAnswer: 2,
        explanation: "`font-size` sets the size of the font.",
      },
      {
        questionText: "What does HTML stand for?",
        options: [
          "Hyper Tool Markup Language",
          "HyperText Markup Language",
          "HyperText Machine Language",
          "HighText Markup Language",
        ],
        correctAnswer: 1,
        explanation: "HTML stands for HyperText Markup Language.",
      },
      {
        questionText:
          "Which CSS property is used to change the background color?",
        options: ["color", "bg-color", "background-color", "background"],
        correctAnswer: 2,
        explanation:
          "`background-color` sets the background color of an element.",
      },
      {
        questionText: "Which HTML tag creates a hyperlink?",
        options: ["<link>", "<href>", "<a>", "<url>"],
        correctAnswer: 2,
        explanation:
          "The `<a>` (anchor) tag creates hyperlinks using the `href` attribute.",
      },
      {
        questionText:
          "Which CSS selector targets elements with a specific class?",
        options: ["#classname", ".classname", "*classname", "@classname"],
        correctAnswer: 1,
        explanation:
          "A period (`.`) before a name targets elements that have that class.",
      },
      {
        questionText: "Which HTML tag defines the largest heading?",
        options: ["<h6>", "<head>", "<h1>", "<heading>"],
        correctAnswer: 2,
        explanation:
          "`<h1>` defines the most important/largest heading; `<h6>` is the smallest.",
      },
      {
        questionText: "What CSS property is used to make text bold?",
        options: ["font-style", "text-weight", "font-weight", "bold"],
        correctAnswer: 2,
        explanation: "`font-weight: bold` makes text bold.",
      },
      {
        questionText:
          "Which HTML attribute specifies an alternate text for an image?",
        options: ["title", "src", "alt", "caption"],
        correctAnswer: 2,
        explanation:
          "The `alt` attribute provides alternative text if the image cannot be displayed.",
      },
      {
        questionText: "What does CSS stand for?",
        options: [
          "Computer Style Sheets",
          "Creative Style System",
          "Cascading Style Sheets",
          "Colorful Style Syntax",
        ],
        correctAnswer: 2,
        explanation: "CSS stands for Cascading Style Sheets.",
      },
      {
        questionText:
          "Which CSS property controls the space between elements' borders and their content?",
        options: ["margin", "spacing", "padding", "border-gap"],
        correctAnswer: 2,
        explanation:
          "`padding` is the space inside the border, between the border and the content.",
      },
      {
        questionText: "Which HTML tag is used to create an unordered list?",
        options: ["<ol>", "<ul>", "<li>", "<list>"],
        correctAnswer: 1,
        explanation:
          "`<ul>` creates an unordered (bulleted) list; `<ol>` creates an ordered (numbered) list.",
      },
      {
        questionText:
          "What value of `display` makes an element a flex container?",
        options: ["block", "inline", "flex", "grid"],
        correctAnswer: 2,
        explanation:
          "`display: flex` turns an element into a flex container, enabling flexbox layout.",
      },
      {
        questionText: "Which HTML tag embeds a JavaScript file?",
        options: ["<javascript>", "<js>", "<script>", "<code>"],
        correctAnswer: 2,
        explanation:
          "The `<script>` tag is used to embed or reference JavaScript code.",
      },
      {
        questionText: "How do you select an element with `id='header'` in CSS?",
        options: [".header", "*header", "#header", "header"],
        correctAnswer: 2,
        explanation: "The `#` symbol selects elements by their `id` attribute.",
      },
    ],
  },
  {
    title: "Node.js & Express",
    description:
      "Intermediate questions on Node.js runtime, Express framework, and REST APIs.",
    timeLimit: 20,
    category: "Backend",
    difficulty: "medium",
    isPublished: true,
    questionsPerAttempt: 5,
    createdBy: adminId,
    questions: [
      {
        questionText:
          "Which module in Node.js is used to create an HTTP server?",
        options: ["url", "http", "path", "fs"],
        correctAnswer: 1,
        explanation:
          "The built-in `http` module provides utilities to create HTTP servers.",
      },
      {
        questionText: "What does `req.params` contain in Express?",
        options: [
          "Query string parameters",
          "Request body data",
          "Route parameters from the URL",
          "HTTP headers",
        ],
        correctAnswer: 2,
        explanation:
          "`req.params` holds named route segments, e.g. `/users/:id` → `req.params.id`.",
      },
      {
        questionText:
          "Which HTTP method is typically used to update a resource partially?",
        options: ["GET", "POST", "PUT", "PATCH"],
        correctAnswer: 3,
        explanation:
          "`PATCH` is used for partial updates, while `PUT` replaces the entire resource.",
      },
      {
        questionText: "What is middleware in Express?",
        options: [
          "A database connector",
          "A function that has access to req, res, and next",
          "A template engine",
          "A routing module",
        ],
        correctAnswer: 1,
        explanation:
          "Middleware functions can read/modify req & res and call `next()` to pass control.",
      },
      {
        questionText:
          "Which package is commonly used for environment variables in Node.js?",
        options: ["env-config", "dotenv", "config", "process-env"],
        correctAnswer: 1,
        explanation:
          "`dotenv` loads environment variables from a `.env` file into `process.env`.",
      },
      {
        questionText: "What does `app.use()` do in Express?",
        options: [
          "Defines a GET route",
          "Starts the server",
          "Mounts middleware or a router",
          "Connects to a database",
        ],
        correctAnswer: 2,
        explanation:
          "`app.use()` mounts middleware functions or sub-routers at a specified path.",
      },
      {
        questionText: "Which Node.js module is used to work with file paths?",
        options: ["fs", "url", "path", "os"],
        correctAnswer: 2,
        explanation:
          "The `path` module provides utilities for working with file and directory paths.",
      },
      {
        questionText:
          "What is the default HTTP status code for a successful `res.json()` response?",
        options: ["201", "204", "200", "302"],
        correctAnswer: 2,
        explanation:
          "Unless overridden with `res.status()`, Express defaults to `200 OK`.",
      },
      {
        questionText: "What does `npm init -y` do?",
        options: [
          "Installs all dependencies",
          "Creates a package.json with default values",
          "Initializes a Git repository",
          "Runs the application",
        ],
        correctAnswer: 1,
        explanation:
          "`npm init -y` creates a `package.json` file with all default values, skipping the interactive prompt.",
      },
      {
        questionText: "Which Express method is used to send a JSON response?",
        options: ["res.send()", "res.json()", "res.write()", "res.end()"],
        correctAnswer: 1,
        explanation:
          "`res.json()` sends a JSON response and automatically sets the `Content-Type` header to `application/json`.",
      },
      {
        questionText: "How do you access query string parameters in Express?",
        options: ["req.body", "req.params", "req.query", "req.headers"],
        correctAnswer: 2,
        explanation:
          "`req.query` contains the parsed query string, e.g. `/search?q=node` → `req.query.q === 'node'`.",
      },
      {
        questionText:
          "Which of the following is an Express error-handling middleware signature?",
        options: [
          "(req, res) => {}",
          "(req, res, next) => {}",
          "(err, req, res, next) => {}",
          "(err, res) => {}",
        ],
        correctAnswer: 2,
        explanation:
          "Error-handling middleware must have exactly 4 arguments: `(err, req, res, next)`.",
      },
      {
        questionText: "What is the purpose of `express.json()` middleware?",
        options: [
          "Converts response to JSON",
          "Parses incoming requests with JSON payloads",
          "Validates JSON schemas",
          "Stringifies JavaScript objects",
        ],
        correctAnswer: 1,
        explanation:
          "`express.json()` parses incoming requests with JSON bodies and populates `req.body`.",
      },
      {
        questionText:
          "Which Node.js global object provides information about the current process?",
        options: ["global", "window", "process", "system"],
        correctAnswer: 2,
        explanation:
          "The `process` global object provides information about and control over the current Node.js process.",
      },
      {
        questionText: "What does `nodemon` do?",
        options: [
          "Minifies Node.js files",
          "Monitors files and restarts the server on changes",
          "Manages Node.js versions",
          "Runs Node.js tests",
        ],
        correctAnswer: 1,
        explanation:
          "`nodemon` is a utility that monitors for file changes and automatically restarts the Node.js application.",
      },
    ],
  },
  {
    title: "MongoDB & Mongoose",
    description:
      "Advanced questions covering MongoDB concepts and Mongoose ODM.",
    timeLimit: 25,
    category: "Database",
    difficulty: "hard",
    isPublished: true,
    questionsPerAttempt: 5,
    createdBy: adminId,
    questions: [
      {
        questionText: "What type of database is MongoDB?",
        options: [
          "Relational",
          "Document-oriented NoSQL",
          "Graph",
          "Key-Value",
        ],
        correctAnswer: 1,
        explanation:
          "MongoDB stores data as BSON documents — it is a document-oriented NoSQL database.",
      },
      {
        questionText: "Which Mongoose method finds a document by its `_id`?",
        options: [
          "Model.find()",
          "Model.findOne()",
          "Model.findById()",
          "Model.get()",
        ],
        correctAnswer: 2,
        explanation: "`findById()` is a shorthand for `findOne({ _id: id })`.",
      },
      {
        questionText: "What does the `populate()` method do in Mongoose?",
        options: [
          "Inserts multiple documents",
          "Replaces ObjectId references with actual documents",
          "Runs an aggregation pipeline",
          "Creates indexes",
        ],
        correctAnswer: 1,
        explanation:
          "`populate()` fills in referenced documents from other collections automatically.",
      },
      {
        questionText:
          "Which MongoDB operator selects documents where a field value is greater than the specified value?",
        options: ["$gte", "$gt", "$lt", "$eq"],
        correctAnswer: 1,
        explanation:
          '`$gt` means "greater than"; `$gte` means "greater than or equal to".',
      },
      {
        questionText: "What is a MongoDB collection?",
        options: [
          "A row in a table",
          "A group of related documents (equivalent to a SQL table)",
          "A database index",
          "A schema definition",
        ],
        correctAnswer: 1,
        explanation:
          "A collection is a grouping of MongoDB documents, analogous to a table in relational databases.",
      },
      {
        questionText:
          "Which MongoDB operator is used to update a specific field without replacing the entire document?",
        options: ["$replace", "$set", "$update", "$put"],
        correctAnswer: 1,
        explanation:
          "`$set` updates only the specified fields; other fields remain unchanged.",
      },
      {
        questionText: "What does `mongoose.Schema.Types.ObjectId` represent?",
        options: [
          "A UUID string",
          "A 12-byte BSON identifier used as a document reference",
          "An auto-incremented integer ID",
          "A SHA-256 hash",
        ],
        correctAnswer: 1,
        explanation:
          "ObjectId is a 12-byte BSON type that MongoDB uses as the default `_id` value and for cross-collection references.",
      },
      {
        questionText:
          "Which Mongoose method is used to insert multiple documents at once?",
        options: [
          "Model.create()",
          "Model.insertMany()",
          "Model.save()",
          "Model.bulkWrite()",
        ],
        correctAnswer: 1,
        explanation:
          "`insertMany()` inserts multiple documents efficiently in one operation, bypassing pre-save hooks.",
      },
      {
        questionText: "What does the `$in` operator do in MongoDB?",
        options: [
          "Checks if a value is inside a nested document",
          "Selects documents where a field value matches any value in an array",
          "Joins two collections",
          "Increments a numeric field",
        ],
        correctAnswer: 1,
        explanation:
          "`$in` selects documents where the field value equals any value in the specified array.",
      },
      {
        questionText: "Which Mongoose hook fires before a document is saved?",
        options: [
          "post('save')",
          "pre('save')",
          "before('save')",
          "on('save')",
        ],
        correctAnswer: 1,
        explanation:
          "`schema.pre('save', fn)` registers middleware that runs before saving a document.",
      },
      {
        questionText: "What is an index in MongoDB?",
        options: [
          "A backup of the database",
          "A data structure that improves query speed",
          "A read-only view of a collection",
          "A schema validation rule",
        ],
        correctAnswer: 1,
        explanation:
          "Indexes store a small portion of the collection data in an easy-to-traverse form, significantly speeding up queries.",
      },
      {
        questionText:
          "Which aggregation stage filters documents similar to `find()`?",
        options: ["$group", "$project", "$match", "$sort"],
        correctAnswer: 2,
        explanation:
          "`$match` filters documents that meet the specified conditions, acting like a SQL `WHERE` clause.",
      },
      {
        questionText:
          "What is the purpose of the `unique: true` option on a Mongoose schema field?",
        options: [
          "Makes the field required",
          "Creates a unique index to prevent duplicate values",
          "Encrypts the field value",
          "Prevents the field from being queried",
        ],
        correctAnswer: 1,
        explanation:
          "`unique: true` tells Mongoose (and MongoDB) to create a unique index, rejecting duplicate values.",
      },
      {
        questionText: "Which method removes a document matching a filter?",
        options: [
          "Model.findByIdAndDelete()",
          "Model.remove()",
          "Model.deleteOne()",
          "Both A and C",
        ],
        correctAnswer: 3,
        explanation:
          "Both `findByIdAndDelete()` and `deleteOne()` can remove a document; `findByIdAndDelete()` also returns the deleted document.",
      },
      {
        questionText: "What does the `lean()` method do in a Mongoose query?",
        options: [
          "Enables strict mode",
          "Returns plain JavaScript objects instead of Mongoose documents",
          "Runs the query without validation",
          "Limits the result to one document",
        ],
        correctAnswer: 1,
        explanation:
          "`lean()` skips hydrating Mongoose documents, returning plain JS objects — much faster for read-only queries.",
      },
    ],
  },
];

const buildResults = (users, quizzes) => {
  const [, alice, bob, carol] = users; // skip admin

  /**
   * Helper: build a result with random correct/wrong answers
   */
  const makeResult = (userId, quiz, wrongCount = 0) => {
    const answers = quiz.questions.map((q, i) => {
      const isCorrect = i >= wrongCount; // first `wrongCount` are wrong
      const selectedAnswer = isCorrect
        ? q.correctAnswer
        : (q.correctAnswer + 1) % q.options.length;
      return { questionIndex: i, selectedAnswer, isCorrect };
    });

    const score = answers.filter((a) => a.isCorrect).length;
    const total = quiz.questions.length;
    const percentage = Math.round((score / total) * 100);

    return {
      userId,
      quizId: quiz._id,
      answers,
      score,
      totalQuestions: total,
      percentage,
      timeTaken: Math.floor(Math.random() * (quiz.timeLimit * 60 * 0.8)) + 60,
      submittedAt: new Date(
        Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000),
      ),
    };
  };

  return [
    makeResult(alice._id, quizzes[0], 0), // Alice: 100% on JS
    makeResult(alice._id, quizzes[1], 1), // Alice: 1 wrong on HTML/CSS
    makeResult(alice._id, quizzes[2], 2), // Alice: 2 wrong on Node.js
    makeResult(bob._id, quizzes[0], 1), // Bob:   1 wrong on JS
    makeResult(bob._id, quizzes[2], 0), // Bob:   100% on Node.js
    makeResult(bob._id, quizzes[3], 1), // Bob:   1 wrong on MongoDB
    makeResult(carol._id, quizzes[0], 2), // Carol: 2 wrong on JS
    makeResult(carol._id, quizzes[1], 0), // Carol: 100% on HTML/CSS
    makeResult(carol._id, quizzes[3], 2), // Carol: 2 wrong on MongoDB
  ];
};

// ─── Seeder Logic ─────────────────────────────────────────────────────────────

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✔  MongoDB connected");

    // ── Check if data already exists ──────────────────────────────────────────
    const [userCount, quizCount, resultCount] = await Promise.all([
      User.countDocuments(),
      Quiz.countDocuments(),
      Result.countDocuments(),
    ]);

    if (userCount > 0 || quizCount > 0 || resultCount > 0) {
      console.log("⚠  Database already has data — seeder skipped.");
      console.log(
        `   Users: ${userCount} | Quizzes: ${quizCount} | Results: ${resultCount}`,
      );
      await mongoose.disconnect();
      process.exit(0);
    }

    console.log("📦  Database is empty — starting seed...\n");

    // ── 1. Create Users ───────────────────────────────────────────────────────
    // Hash passwords manually because insertMany bypasses pre-save hooks
    const hashedUsers = await Promise.all(
      usersData.map(async (u) => {
        const salt = await bcrypt.genSalt(12);
        return { ...u, password: await bcrypt.hash(u.password, salt) };
      }),
    );
    const users = await User.insertMany(hashedUsers);
    console.log(`✔  Created ${users.length} users`);
    users.forEach((u) => console.log(`     ${u.role.padEnd(8)} ${u.email}`));

    // ── 2. Create Quizzes ─────────────────────────────────────────────────────
    const admin = users.find((u) => u.role === "admin");
    const quizzes = await Quiz.insertMany(buildQuizzes(admin._id));
    console.log(`\n✔  Created ${quizzes.length} quizzes`);
    quizzes.forEach((q) => console.log(`     [${q.difficulty}] ${q.title}`));

    // ── 3. Create Results ─────────────────────────────────────────────────────
    const results = await Result.insertMany(buildResults(users, quizzes));
    console.log(`\n✔  Created ${results.length} results`);

    console.log("\n🎉  Seed completed successfully!\n");
    console.log("Default credentials:");
    console.log("  Admin   → admin@quizapp.com   / admin123");
    console.log("  Student → alice@example.com   / student123");
    console.log("  Student → bob@example.com     / student123");
    console.log("  Student → carol@example.com   / student123\n");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌  Seeder failed:", err.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_graphql_1 = require("express-graphql");
const path_1 = __importDefault(require("path"));
const graphql_1 = require("graphql");
const authors = [
    { id: 1, name: "J. K. Rowling" },
    { id: 2, name: "J. R. R. Tolkien" },
    { id: 3, name: "Brent Weeks" },
];
const books = [
    { id: 1, name: "Harry Potter and the Chamber of Secrets", authorId: 1 },
    { id: 2, name: "Harry Potter and the Prisoner of Azkaban", authorId: 1 },
    { id: 3, name: "Harry Potter and the Goblet of Fire", authorId: 1 },
    { id: 4, name: "The Fellowship of the Ring", authorId: 2 },
    { id: 5, name: "The Two Towers", authorId: 2 },
    { id: 6, name: "The Return of the King", authorId: 2 },
    { id: 7, name: "The Way of Shadows", authorId: 3 },
    { id: 8, name: "Beyond the Shadows", authorId: 3 },
];
// Declare types first to avoid circular dependency
const BookType = new graphql_1.GraphQLObjectType({
    name: "Book",
    description: "This represents a book written by an author",
    fields: () => ({
        id: { type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLInt) },
        name: { type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLString) },
        authorId: { type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLInt) },
        author: {
            type: AuthorType,
            resolve: (book) => {
                return authors.find((author) => author.id === book.authorId);
            },
        },
    }),
});
const AuthorType = new graphql_1.GraphQLObjectType({
    name: "Author",
    description: "This represents an author of a book",
    fields: () => ({
        id: {
            type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLInt),
        },
        name: {
            type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLString),
        },
        books: {
            type: new graphql_1.GraphQLList(BookType),
            resolve: (author) => {
                return books.filter((book) => book.authorId === author.id);
            },
        },
    }),
});
const RootQueryType = new graphql_1.GraphQLObjectType({
    name: "Query",
    description: "Root Query",
    fields: () => ({
        book: {
            type: BookType,
            description: "Get a single book by ID",
            args: {
                id: { type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLInt) },
            },
            resolve: (parent, args) => {
                return books.find((book) => book.id === args.id);
            },
        },
        books: {
            type: new graphql_1.GraphQLList(BookType),
            description: "List of all books",
            resolve: () => books,
        },
        authors: {
            type: new graphql_1.GraphQLList(AuthorType),
            description: "List of all authors",
            resolve: () => authors,
        },
    }),
});
const RootMutation = new graphql_1.GraphQLObjectType({
    name: "Mutation",
    description: "Root Mutation",
    fields: () => ({
        addBook: {
            type: BookType,
            description: "Add a new book",
            args: {
                name: { type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLString) },
                authorId: { type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLInt) },
            },
            resolve: (parent, args) => {
                const book = {
                    id: books.length + 1,
                    name: args.name,
                    authorId: args.authorId,
                };
                books.push(book);
                return book;
            },
        },
        addAuthor: {
            type: AuthorType,
            description: "Add a new author",
            args: {
                name: { type: (0, graphql_1.GraphQLNonNull)(graphql_1.GraphQLString) },
            },
            resolve: (parent, args) => {
                const author = {
                    id: authors.length + 1,
                    name: args.name,
                };
                authors.push(author);
                return author;
            },
        },
    }),
});
const schema = new graphql_1.GraphQLSchema({
    query: RootQueryType,
    mutation: RootMutation,
});
const app = (0, express_1.default)();
// Enable CORS for frontend
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    if (req.method === "OPTIONS") {
        res.sendStatus(200);
    }
    else {
        next();
    }
});
// Serve static files
app.use(express_1.default.static(path_1.default.join(__dirname, "../public")));
app.use("/graphql", (0, express_graphql_1.graphqlHTTP)({
    schema: schema,
    graphiql: true,
}));
// Serve the frontend at root
app.get("/", (req, res) => {
    res.sendFile(path_1.default.join(__dirname, "../public/index.html"));
});
app.listen(4000, () => {
    console.log("Server is running on port 4000...");
    console.log("Frontend: http://localhost:4000");
    console.log("GraphiQL: http://localhost:4000/graphql");
});

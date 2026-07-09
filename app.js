const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));

// Enable static files
app.use(express.static('public'));

// Set up view engine
app.set('view engine', 'ejs');

// Create MySQL connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '10191817Eyel!',
    database: 'c237_supermarketapp'
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Set up multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images');
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

// Home page - Display all products
app.get('/', (req, res) => {
    const sql = 'SELECT * FROM products';

    connection.query(sql, (error, results) => {
        if (error) {
            console.error(error);
            return res.send('Error retrieving products');
        }

        res.render('index', { products: results });
    });
});

// Display single product
app.get('/product/:id', (req, res) => {
    const id = req.params.id;

    const sql = 'SELECT * FROM products WHERE productId = ?';

    connection.query(sql, [id], (error, results) => {
        if (error) {
            console.error(error);
            return res.send('Error retrieving product');
        }

        res.render('product', { product: results[0] });
    });
});

// Show Add Product Form
app.get('/addProduct', (req, res) => {
    res.render('addProduct');
});

// Add Product
app.post('/addProduct', upload.single('image'), (req, res) => {
    const { name, quantity, price } = req.body;

    let image;

    if (req.file) {
        image = req.file.filename;
    } else {
        image = null;
    }

    const sql = `
        INSERT INTO products (name, quantity, price, image)
        VALUES (?, ?, ?, ?)
    `;

    connection.query(
        sql,
        [name, quantity, price, image],
        (error, results) => {
            if (error) {
                console.error(error);
                return res.send('Error adding product');
            }

            res.redirect('/');
        }
    );
});

// Show Edit Product Form
app.get('/editProduct/:id', (req, res) => {
    const id = req.params.id;

    const sql = 'SELECT * FROM products WHERE productId = ?';

    connection.query(sql, [id], (error, results) => {
        if (error) {
            console.error(error);
            return res.send('Error retrieving product');
        }

        res.render('editProduct', {
            product: results[0]
        });
    });
});

// Update Product
app.post('/editProduct/:id', upload.single('image'), (req, res) => {
    const id = req.params.id;
    const { name, quantity, price } = req.body;

    let image = req.body.currentImage;

    if (req.file) {
        image = req.file.filename;
    }

    const sql = `
        UPDATE products
        SET name = ?, quantity = ?, price = ?, image = ?
        WHERE productId = ?
    `;

    connection.query(
        sql,
        [name, quantity, price, image, id],
        (error, results) => {
            if (error) {
                console.error(error);
                return res.send('Error updating product');
            }

            res.redirect('/');
        }
    );
});

// Delete Product
app.get('/deleteProduct/:id', (req, res) => {
    const id = req.params.id;

    const sql = 'DELETE FROM products WHERE productId = ?';

    connection.query(sql, [id], (error, results) => {
        if (error) {
            console.error(error);
            return res.send('Error deleting product');
        }

        res.redirect('/');
    });
});

// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
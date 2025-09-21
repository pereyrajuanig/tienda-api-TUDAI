import express from 'express'
import fs from 'fs'
import path from 'path'

const productsFile = path.join(process.cwd(), 'data', 'products.json')
const PORT = process.env.PORT ?? 3000

const app = express()
app.use(express.json())

app.get('/', (req, res) => {
    res.json({ 
        message: 'Bienvenido a la API de Tienda TUDAI',
        endpoints: {
            'GET /products': 'Obtener todos los productos',
            'POST /products': 'Crear un nuevo producto',
            'PUT /products/:id': 'Actualizar un producto',
            'DELETE /products/:id': 'Eliminar un producto',
            'GET /products/:id': 'Obtener un producto por su ID'
        }
    })
})


app.get('/products', (req, res) => {
    fs.readFile(productsFile, (err, data) => {
        if (err) {
            return res.status(500).send('Error al leer el archivo de productos')
        }
        res.send(JSON.parse(data))
    })
})

app.post('/products', (req, res) => {
    const { name, price } = req.body
    if (!name || !price) {
        return res.status(400).send('Nombre y precio son requeridos')
    }
    if (typeof name !== 'string' || typeof price !== 'number') {
        return res.status(400).send('Nombre debe ser un string y precio debe ser un número')
    }
    if (price <= 0) {
        return res.status(400).send('Precio debe ser mayor a 0')
    }
    if (name.length < 3) {
        return res.status(400).send('Nombre debe tener al menos 3 caracteres')
    }
    if (name.length > 100) {
        return res.status(400).send('Nombre debe tener menos de 100 caracteres')
    }
    const products = JSON.parse(fs.readFileSync(productsFile, 'utf8'))

    if (products.some(product => product.name === name)) {
        return res.status(400).send('Producto ya existe')
    }
    const newProduct = {
        id: products.length + 1,
        name,
        price
    }
    products.push(newProduct)
    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2))
    res.status(201).send(newProduct)
})
app.put('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id)
    if (isNaN(productId)) {
        return res.status(400).send('ID de producto inválido')
    }
    const { name, price } = req.body
    if (!name || !price) {
        return res.status(400).send('Nombre y precio son requeridos')
    }
    if (typeof name !== 'string' || typeof price !== 'number') {
        return res.status(400).send('Nombre debe ser un string y precio debe ser un número')
    }
    if (price <= 0) {
        return res.status(400).send('Precio debe ser mayor a 0')
    }
    if (name.length < 3) {
        return res.status(400).send('Nombre debe tener al menos 3 caracteres')
    }
    if (name.length > 100) {
        return res.status(400).send('Nombre debe tener menos de 100 caracteres')
    }

    const products = JSON.parse(fs.readFileSync(productsFile, 'utf8'))

    const product = products.find(product => product.id === productId)
    if (!product) {
        return res.status(404).send('Producto no encontrado')
    }
    
    if (products.some(p => p.name === name && p.id !== productId)) {
        return res.status(400).send('Producto ya existe')
    }
    product.name = name
    product.price = price
    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2))
    res.status(200).send(product)
})

app.delete('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id)
    if (isNaN(productId)) {
        return res.status(400).send('ID de producto inválido')
    }
    const products = JSON.parse(fs.readFileSync(productsFile, 'utf8'))

    const product = products.find(product => product.id === productId)
    if (!product) {
        return res.status(404).send('Producto no encontrado')
    }
    products.splice(products.indexOf(product), 1)
    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2))
    res.status(200).send(product)
})

app.get('/products/:id', (req, res) => {
    const productId = parseInt(req.params.id)
    if (isNaN(productId)) {
        return res.status(400).send('ID de producto inválido')
    }
    const products = JSON.parse(fs.readFileSync(productsFile, 'utf8'))
    const product = products.find(product => product.id === productId)
    if (!product) {
        return res.status(404).send('Producto no encontrado')
    }
    res.status(200).send(product)
})

app.listen(PORT, () => {
    console.log(`server listening on port http://localhost:${PORT}`)
})
import express from 'express'
import fs from 'fs/promises'
import path from 'path'

// Este proyecto esta hecho con ES Modules, una forma moderna de manejar modulos en Node.js 
// Se utiliza express para crear el servidor, es un framework para crear APIs en Node.js
// Se utiliza path para manejar las rutas de los archivos
// Se utiliza promesas para manejar la lectura y escritura de archivos de manera asíncrona y asi evitar bloqueos del servidor
// Esto permite que el servidor pueda manejar multiples peticiones concurrentes sin bloqueos
// 

const productsFile = path.join(process.cwd(), 'data', 'products.json') // Ruta del archivo de productos
const PORT = process.env.PORT ?? 3000 // Puerto del servidor

const app = express() // Instancia de express
app.use(express.json()) // Middleware para parsear el body de las peticiones a JSON

// Funciones auxiliares para manejo asíncrono de archivos
async function readProducts() { // Funcion para leer el archivo de productos
    try { // Try catch para manejar errores
        const data = await fs.readFile(productsFile, 'utf8') // Lee el archivo de productos
        return JSON.parse(data) // Retorna los productos como un array de objetos
    } catch (error) {
        if (error.code === 'ENOENT') { // Si el archivo no existe, devolver array vacío
            // Si el archivo no existe, devolver array vacío
            return []
        }
        throw error
    }
}

async function writeProducts(products) { // Funcion para escribir el archivo de productos
    try {
        await fs.writeFile(productsFile, JSON.stringify(products, null, 2)) // Escribe el archivo de productos
    } catch (error) {
        throw error
    }
}

app.get('/', (req, res) => { // Ruta raiz
    res.json({  // Retorna un JSON con el mensaje de bienvenida y los endpoints disponibles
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


app.get('/products', async (req, res) => { // Ruta para obtener todos los productos
    try {
        const products = await readProducts() // Lee el archivo de productos
        res.json(products) // Retorna los productos como un array de objetos
    } catch (error) {
        console.error('Error al leer productos:', error)
        res.status(500).json({ error: 'Error al leer el archivo de productos' }) // Retorna un JSON con el error
    }
})

app.post('/products', async (req, res) => { // Ruta para crear un nuevo producto
    try {
        const { name, price } = req.body // Obtiene el nombre y precio del body de la peticion
        if (!name || !price) {
            return res.status(400).json({ error: 'Nombre y precio son requeridos' }) // Retorna un JSON con el error
        }
        if (typeof name !== 'string' || typeof price !== 'number') { // Si el nombre no es un string o el precio no es un numero, retorna un JSON con el error
            return res.status(400).json({ error: 'Nombre debe ser un string y precio debe ser un número' }) // Retorna un JSON con el error
        }
        if (price <= 0) { // Si el precio es menor o igual a 0, retorna un JSON con el error
            return res.status(400).json({ error: 'Precio debe ser mayor a 0' }) // Retorna un JSON con el error
        }
        if (name.length < 3) { // Si el nombre tiene menos de 3 caracteres, retorna un JSON con el error
            return res.status(400).json({ error: 'Nombre debe tener al menos 3 caracteres' })
        }
        if (name.length > 100) { // Si el nombre tiene mas de 100 caracteres, retorna un JSON con el error
            return res.status(400).json({ error: 'Nombre debe tener menos de 100 caracteres' })
        }

        const products = await readProducts() // Lee el archivo de productos

        if (products.some(product => product.name === name)) { // Si el nombre del producto ya existe, retorna un JSON con el error
            return res.status(400).json({ error: 'Producto ya existe' }) // Retorna un JSON con el error
        }

        const newProduct = { // Crea un nuevo producto
            id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1, // Si hay productos, obtiene el ID del producto mas grande y le suma 1, si no hay productos, el ID es 1
            name, // Nombre del producto
            price // Precio del producto
        }
        
        products.push(newProduct) // Agrega el nuevo producto al array de productos
        await writeProducts(products) // Escribe el archivo de productos
        res.status(201).json(newProduct) // Retorna un JSON con el nuevo producto
    } catch (error) {
        console.error('Error al crear producto:', error) // Imprime el error en la consola
        res.status(500).json({ error: 'Error interno del servidor' })
    }
})
app.put('/products/:id', async (req, res) => { // Ruta para actualizar un producto
    try {
        const productId = parseInt(req.params.id) // Obtiene el ID del producto de la peticion
        if (isNaN(productId)) { // Si el ID no es un numero, retorna un JSON con el error
            return res.status(400).json({ error: 'ID de producto inválido' }) // Retorna un JSON con el error
        }
        const { name, price } = req.body // Obtiene el nombre y precio del body de la peticion
        if (!name || !price) { // Si el nombre o el precio no son proporcionados, retorna un JSON con el error
            return res.status(400).json({ error: 'Nombre y precio son requeridos' }) // Retorna un JSON con el error
        }
        if (typeof name !== 'string' || typeof price !== 'number') { // Si el nombre no es un string o el precio no es un numero, retorna un JSON con el error
            return res.status(400).json({ error: 'Nombre debe ser un string y precio debe ser un número' }) // Retorna un JSON con el error
        }
        if (price <= 0) { // Si el precio es menor o igual a 0, retorna un JSON con el error
            return res.status(400).json({ error: 'Precio debe ser mayor a 0' }) // Retorna un JSON con el error
        }
        if (name.length < 3) { // Si el nombre tiene menos de 3 caracteres, retorna un JSON con el error
            return res.status(400).json({ error: 'Nombre debe tener al menos 3 caracteres' }) // Retorna un JSON con el error
        }
        if (name.length > 100) { // Si el nombre tiene mas de 100 caracteres, retorna un JSON con el error
            return res.status(400).json({ error: 'Nombre debe tener menos de 100 caracteres' }) // Retorna un JSON con el error
        }

        const products = await readProducts() // Lee el archivo de productos

        const product = products.find(product => product.id === productId) // Busca el producto por su ID
        if (!product) { // Si el producto no existe, retorna un JSON con el error
            return res.status(404).json({ error: 'Producto no encontrado' })
        }
        
        if (products.some(p => p.name === name && p.id !== productId)) { // Si el nombre del producto ya existe, retorna un JSON con el error           
            return res.status(400).json({ error: 'Producto ya existe' }) // Retorna un JSON con el error
        }
        
        product.name = name // Actualiza el nombre del producto
        product.price = price // Actualiza el precio del producto
        await writeProducts(products) // Escribe el archivo de productos
        res.status(200).json(product) // Retorna un JSON con el producto actualizado
    } catch (error) {
        console.error('Error al actualizar producto:', error)
        res.status(500).json({ error: 'Error interno del servidor' })
    }
})

app.delete('/products/:id', async (req, res) => { // Ruta para eliminar un producto
    try {
        const productId = parseInt(req.params.id) // Obtiene el ID del producto de la peticion
        if (isNaN(productId)) { // Si el ID no es un numero, retorna un JSON con el error
            return res.status(400).json({ error: 'ID de producto inválido' }) // Retorna un JSON con el error
        }

        const products = await readProducts() // Lee el archivo de productos

        const productIndex = products.findIndex(product => product.id === productId) // Busca el producto por su ID
        if (productIndex === -1) { // Si el producto no existe, retorna un JSON con el error
            return res.status(404).json({ error: 'Producto no encontrado' }) // Retorna un JSON con el error
        }

        const deletedProduct = products[productIndex] // Obtiene el producto eliminado
        products.splice(productIndex, 1) // Elimina el producto del array de productos
        await writeProducts(products) // Escribe el archivo de productos
        res.status(200).json(deletedProduct) // Retorna un JSON con el producto eliminado
    } catch (error) {
        console.error('Error al eliminar producto:', error)
        res.status(500).json({ error: 'Error interno del servidor' }) 
    }
})

app.get('/products/:id', async (req, res) => { // Ruta para obtener un producto por su ID
    try {
        const productId = parseInt(req.params.id) // Obtiene el ID del producto de la peticion
        if (isNaN(productId)) { // Si el ID no es un numero, retorna un JSON con el error
            return res.status(400).json({ error: 'ID de producto inválido' }) // Retorna un JSON con el error
        }

        const products = await readProducts() // Lee el archivo de productos
        const product = products.find(product => product.id === productId) // Busca el producto por su ID
        if (!product) { // Si el producto no existe, retorna un JSON con el error       
            return res.status(404).json({ error: 'Producto no encontrado' })
        }
        
        res.status(200).json(product) // Retorna un JSON con el producto
    } catch (error) {
        console.error('Error al obtener producto:', error) // Imprime el error en la consola
        res.status(500).json({ error: 'Error interno del servidor' })
    }
})

app.listen(PORT, () => { // Inicia el servidor  
    console.log(`server listening on port http://localhost:${PORT}`) // Imprime el mensaje de que el servidor esta escuchando en el puerto especificado
})
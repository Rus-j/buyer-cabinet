import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { order } from './order'
import './styles.css'
import './products.css'

document.title = 'Заявка № ' + order.number + ' · Комплект'
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

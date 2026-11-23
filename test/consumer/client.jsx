import { hydrateRoot } from 'react-dom/client'
import { Example } from './Example.jsx'

const app = document.getElementById('app')
if (app) hydrateRoot(app, <Example />)

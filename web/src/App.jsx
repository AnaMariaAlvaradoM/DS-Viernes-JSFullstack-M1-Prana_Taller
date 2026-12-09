import Encabezado from './components/Encabezado.jsx'
import ListaClases from './components/ListaClases.jsx'
import { clases } from './data/clases.js'

function App() {
  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <Encabezado />
      <ListaClases clases={clases}  />
    </main>
  )
}

export default App
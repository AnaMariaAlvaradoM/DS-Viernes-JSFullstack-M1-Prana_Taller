import TarjetaClase from './TarjetaClase.jsx'

function ListaClases({ clases }) {
  return (
    <section className="grid gap-6 sm:grid-cols-2">
      {clases.map((clase) => (
        <TarjetaClase key={clase.id} clase={clase} />
      ))}
    </section>
  )
}
export default ListaClases
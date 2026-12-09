function TarjetaClase({ clase }) {

  return (
    <article className="rounded-xl bg-white p-6 shadow">
      <h2 className="text-xl font-semibold text-slate-800">{clase.nombre}</h2>
      <p className="text-slate-600">{clase.instructora}</p>
      <p className="text-slate-600">{clase.horario}</p>
    {clase.cupo > 0 ? (
        <>
             <p className="text-slate-600">Cupos: {clase.cupo}</p>
            <button className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-white hover:bg-teal-700">
                Inscribirse
            </button>
        </>
    ) : (
        <p className="mt-4 font-semibold text-rose-600">Clase llena</p>
    )}

    </article>
  )
}

export default TarjetaClase

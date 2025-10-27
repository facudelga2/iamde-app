import Hero from '../components/Hero';

export default function Home() {
  return (
    <div className="space-y-6">
      <Hero />
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card">
          <h3 className="font-semibold text-iamde-primary">Alumnos</h3>
          <p className="text-sm mt-1 text-gray-600">Inscripción, legajos y seguimiento.</p>
        </div>
        <div className="card">
          <h3 className="font-semibold text-iamde-primary">Carreras</h3>
          <p className="text-sm mt-1 text-gray-600">Plan de estudio y organización académica.</p>
        </div>
        <div className="card">
          <h3 className="font-semibold text-iamde-primary">Cursos</h3>
          <p className="text-sm mt-1 text-gray-600">Asignaturas, horarios y docentes.</p>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative overflow-hidden rounded-xl2 shadow-soft">
      <img src="/hero.jpg" alt="Instituto IAMDE campus" className="w-full h-[320px] object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-iamde-primary/70 via-iamde-primary/40 to-transparent"></div>
      <div className="absolute inset-0 flex items-center">
        <div className="px-6 md:px-10 text-white max-w-3xl">
          <h1 className="text-3xl md:text-4xl font-semibold leading-tight">
            Plataforma de Gestión Académica y Administrativa IAMDE
          </h1>
          <p className="mt-3 text-white/90">
            Centralizá alumnos, carreras y cursos en un sistema moderno y seguro.
          </p>
          <div className="mt-5 flex gap-3">
            <a className="btn btn-primary" href="/login">Ingresar</a>
            <a className="btn" href="/dashboard">Ir al Panel</a>
          </div>
        </div>
      </div>
    </section>
  );
}

const projects = [
  {
    title: 'Personal Portfolio',
    category: 'Full-stack portfolio',
    description: 'A responsive personal portfolio and contact experience built to present my profile, technical skills, experience, and CV.',
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express'],
    live: 'https://portfolio-liart-pi-72.vercel.app/',
  },
  {
    title: 'Full-Stack Community Hub',
    category: 'Community platform',
    description: 'A collaborative platform concept for discovering local tutors, tradespeople, and community services through a clear digital experience.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB'],
  },
]

const Portofolio = () => {
  return (
    <main className="bg-white">
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-600">Selected work</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-black sm:text-6xl">Projects built with purpose.</h1>
          <p className="mt-5 text-lg leading-8 text-black">A focused selection of web products that combine responsive interfaces, practical functionality, and clear user journeys.</p>
        </div>

        <div className="mt-14 grid gap-7 lg:grid-cols-2">
          {projects.map((project) => (
            <article key={project.title} className="group overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex aspect-[16/9] items-end bg-white p-8">
                <div className="border-l-4 border-l-orange-500 pl-5">
                  <p className="text-sm font-bold uppercase tracking-[0.16em] text-orange-600">{project.category}</p>
                  <p className="mt-2 text-2xl font-black text-black">{project.title}</p>
                </div>
              </div>
              <div className="p-7 sm:p-8">
                <p className="leading-7 text-black">{project.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <span key={item} className="rounded-md bg-white px-3 py-1.5 text-xs font-bold text-black">{item}</span>
                  ))}
                </div>
                {project.live && (
                  <a href={project.live} target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-2 font-bold text-black hover:text-black">
                    View live project
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Portofolio
